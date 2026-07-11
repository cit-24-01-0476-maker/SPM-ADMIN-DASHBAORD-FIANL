import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { firebaseAuth, firestore } from "@/lib/firebase/client";
import type { AccessProfile } from "./types";

interface AuthContextValue {
  firebaseUser: User | null;
  accessProfile: AccessProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  accountType: AccessProfile["accountType"] | null;
  role: string | null;
  companyIds: string[];
  branchIds: string[];
  allowedModules: string[];
  permissions: string[];
  errorMessage: string | null;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Load the caller's accessProfile document directly from Firestore.
 * Firestore security rules enforce that a user may only read their own profile
 * (or all profiles if they are a platform super/admin).
 */
async function loadAccessProfile(uid: string): Promise<{ profile: AccessProfile | null; error: string | null }> {
  try {
    const ref = doc(firestore(), "accessProfiles", uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) return { profile: null, error: "PROFILE_NOT_FOUND" };
    const data = snap.data() as Partial<AccessProfile>;
    const profile: AccessProfile = {
      uid,
      email: data.email ?? "",
      displayName: data.displayName ?? "",
      photoURL: data.photoURL ?? null,
      accountType: (data.accountType ?? "company") as AccessProfile["accountType"],
      role: data.role ?? "",
      status: (data.status ?? "pending") as AccessProfile["status"],
      authProvider: (data.authProvider ?? "password") as AccessProfile["authProvider"],
      companyIds: data.companyIds ?? [],
      branchIds: data.branchIds ?? [],
      defaultCompanyId: data.defaultCompanyId ?? null,
      allowedModules: data.allowedModules ?? [],
      permissions: data.permissions ?? [],
      createdAt: data.createdAt as string | undefined,
      updatedAt: data.updatedAt as string | undefined,
      lastLoginAt: data.lastLoginAt ?? null,
      lastLoginProvider: data.lastLoginProvider ?? null,
    };
    return { profile, error: null };
  } catch (e) {
    return { profile: null, error: e instanceof Error ? e.message : "Failed to load access profile" };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AccessProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setError] = useState<string | null>(null);
  const listenerAttached = useRef(false);

  const hydrate = useCallback(async (user: User | null) => {
    if (!user) {
      setProfile(null);
      setError(null);
      setLoading(false);
      return;
    }
    const { profile: p, error } = await loadAccessProfile(user.uid);
    setProfile(p);
    setError(p ? null : error);
    setLoading(false);
    // Best-effort last-login stamp (allowed by rules on user's own profile)
    if (p) {
      const providerId = user.providerData[0]?.providerId ?? p.authProvider;
      try {
        await updateDoc(doc(firestore(), "accessProfiles", user.uid), {
          lastLoginAt: serverTimestamp(),
          lastLoginProvider: providerId,
        });
      } catch { /* non-fatal */ }
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (listenerAttached.current) return;
    listenerAttached.current = true;
    const auth = firebaseAuth();
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setLoading(true);
      void hydrate(user);
    });
    return () => {
      unsub();
      listenerAttached.current = false;
    };
  }, [hydrate]);

  const refreshProfile = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    await hydrate(firebaseUser);
  }, [firebaseUser, hydrate]);

  const signOutUser = useCallback(async () => {
    setProfile(null);
    setError(null);
    await signOut(firebaseAuth());
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    firebaseUser,
    accessProfile: profile,
    loading,
    isAuthenticated: !!firebaseUser && !!profile && profile.status === "active",
    accountType: profile?.accountType ?? null,
    role: profile?.role ?? null,
    companyIds: profile?.companyIds ?? [],
    branchIds: profile?.branchIds ?? [],
    allowedModules: profile?.allowedModules ?? [],
    permissions: profile?.permissions ?? [],
    errorMessage,
    signOutUser,
    refreshProfile,
  }), [firebaseUser, profile, loading, errorMessage, signOutUser, refreshProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
