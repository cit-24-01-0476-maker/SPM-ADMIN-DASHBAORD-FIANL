import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { firebaseAuth, firestore, configureAuthPersistence } from "@/lib/firebase/client";
import { useAuth } from "@/lib/auth/AuthProvider";
import { guardCompany } from "@/lib/auth/guards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Building2, MailWarning } from "lucide-react";

export const Route = createFileRoute("/company/login")({ component: CompanyLogin });

// One-time bootstrap allowlist. Mirrors isBootstrapCompanyOwner() in firestore.rules.
const BOOTSTRAP_OWNERS: Record<string, { companyIds: string[]; defaultCompanyId: string; role: string }> = {
  "oshadhaperera500@gmail.com": {
    companyIds: [
      "909a7c9d-f9e3-46f5-abd1-902df734af12", // SPM Demo Parking
      "c71cf148-a65a-4535-8fd0-9d58d1ca19f6", // SLTC
    ],
    defaultCompanyId: "909a7c9d-f9e3-46f5-abd1-902df734af12",
    role: "company_owner",
  },
};



const ERROR_MAP: Record<string, string> = {
  "auth/popup-closed-by-user": "Sign-in was cancelled.",
  "auth/popup-blocked": "Popup was blocked. We'll try again with a redirect.",
  "auth/cancelled-popup-request": "Sign-in was cancelled.",
  "auth/network-request-failed": "Unable to connect to Firebase Authentication.",
  PROFILE_NOT_FOUND: "Your Google account has not been invited to an SPM ECO company dashboard.",
  PROFILE_SUSPENDED: "Your company dashboard access is currently disabled.",
  PROFILE_DISABLED: "Your company dashboard access is currently disabled.",
  PROFILE_PENDING: "Your company dashboard invitation is pending approval.",
  WRONG_ACCOUNT_TYPE: "This portal is for company operators only.",
  INVALID_ROLE: "Your role does not have company operator access.",
  NO_COMPANY_ACCESS: "Your account is not linked to any active company.",
  PROVIDER_MISMATCH: "The company dashboard requires Google Sign-In.",
};

function CompanyLogin() {
  const navigate = useNavigate();
  const { firebaseUser, accessProfile, loading, signOutUser, refreshProfile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const bootstrapAttempted = useRef(false);

  // Handle redirect fallback
  useEffect(() => {
    (async () => {
      try {
        await getRedirectResult(firebaseAuth());
      } catch { /* ignore */ }
    })();
  }, []);

  // React to hydrated profile: redirect, bootstrap, or show error
  useEffect(() => {
    if (loading || !firebaseUser) return;
    const providerId = firebaseUser.providerData[0]?.providerId ?? null;
    const g = guardCompany(accessProfile, providerId);
    if (g.ok && accessProfile?.defaultCompanyId) {
      navigate({ to: "/company/$companyId/dashboard", params: { companyId: accessProfile.defaultCompanyId }, replace: true });
      return;
    }

    // One-time bootstrap: if the signed-in Google account is on the bootstrap
    // allowlist and has no accessProfile yet, provision it.
    const emailKey = (firebaseUser.email ?? "").toLowerCase();
    const bootstrap = BOOTSTRAP_OWNERS[emailKey];
    if (
      !g.ok &&
      g.error === "PROFILE_NOT_FOUND" &&
      providerId === "google.com" &&
      bootstrap &&
      !bootstrapAttempted.current
    ) {
      bootstrapAttempted.current = true;
      (async () => {
        try {
          await setDoc(doc(firestore(), "accessProfiles", firebaseUser.uid), {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName ?? firebaseUser.email,
            photoURL: firebaseUser.photoURL ?? null,
            accountType: "company",
            role: bootstrap.role,
            status: "active",
            authProvider: "google.com",
            companyIds: bootstrap.companyIds,
            branchIds: [],
            defaultCompanyId: bootstrap.defaultCompanyId,
            allowedModules: [],
            permissions: [],
            createdAt: serverTimestamp(),
            createdBy: firebaseUser.uid,
            updatedAt: serverTimestamp(),
            updatedBy: firebaseUser.uid,
          });
          await refreshProfile();
        } catch (e) {
          setErr(e instanceof Error ? e.message : "Bootstrap failed.");
        }
      })();
      return;
    }

    if (!g.ok) {
      setErr(ERROR_MAP[g.error] ?? "You are not authorized for a company dashboard.");
      void signOutUser();
    }
  }, [loading, firebaseUser, accessProfile, navigate, signOutUser, refreshProfile]);


  const onGoogle = async () => {
    setBusy(true); setErr(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      await configureAuthPersistence(true);
      await signInWithPopup(firebaseAuth(), provider);
    } catch (e) {
      const code = e instanceof Error && "code" in e ? String((e as { code: unknown }).code) : "";
      if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
        try { await signInWithRedirect(firebaseAuth(), provider); return; }
        catch { setErr("Sign-in failed. Please allow popups and try again."); }
      } else {
        setErr(ERROR_MAP[code] ?? (e instanceof Error ? e.message : "Sign-in failed."));
      }
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-950 via-slate-950 to-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center gap-3 justify-center text-white">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-teal-500 shadow-lg">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <div className="text-lg font-bold leading-none">SPM ECO</div>
            <div className="text-xs text-slate-400">Company Operator Dashboard</div>
          </div>
        </div>

        <Card className="border-slate-800 bg-slate-900/60 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-white">Sign in with Google</CardTitle>
            <CardDescription>Invitation-only. Use the Google account your company administrator invited.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button type="button" onClick={onGoogle} disabled={busy} variant="outline"
                    className="w-full min-h-[48px] bg-white text-slate-900 hover:bg-slate-100 border-slate-300">
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : (
                <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.1a6.94 6.94 0 010-4.2V7.07H2.18a11 11 0 000 9.86l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.65l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"/></svg>
              )}
              Continue with Google
            </Button>

            {err && (
              <Alert variant="destructive" className="border-red-900/40 bg-red-950/40 text-red-200">
                <MailWarning className="h-4 w-4"/>
                <AlertDescription>{err}</AlertDescription>
              </Alert>
            )}

            <div className="rounded-md border border-slate-800 bg-slate-950/40 p-3 text-xs text-slate-400 space-y-1">
              <p><strong className="text-slate-200">Invitation-only.</strong> Your company administrator must create an active <code>accessProfiles/{"{"}uid{"}"}</code> document for your Google account.</p>
              <p>Access is scoped to your invited company and branches. Cross-tenant access is blocked by Firestore security rules.</p>
            </div>

            <div className="text-center text-xs text-slate-500">
              Administrator? <Link to="/platform/login" className="text-primary hover:underline">Master Admin sign in</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
