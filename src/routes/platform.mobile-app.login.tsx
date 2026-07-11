import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { firebaseAuth, firestore, configureAuthPersistence } from "@/lib/firebase/client";
import { useAuth } from "@/lib/auth/AuthProvider";
import { guardMobileControl } from "@/lib/auth/guards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Eye, EyeOff, Loader2, Smartphone, Lock } from "lucide-react";

export const Route = createFileRoute("/platform/mobile-app/login")({ component: MobileControlLogin });

// One-time bootstrap allowlist for Mobile App Control Center admins.
// Mirrors isBootstrapMobileAdmin() in firestore.rules.
const BOOTSTRAP_MOBILE_ADMINS: Record<string, { role: string; displayName: string }> = {
  "mobileadmin@spmeco.app": { role: "mobile_app_admin", displayName: "Mobile App Admin" },
};


const ERROR_MAP: Record<string, string> = {
  "auth/invalid-credential": "Invalid email or password.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/network-request-failed": "Unable to connect to Firebase Authentication.",
  PROFILE_NOT_FOUND: "Your account exists, but mobile-control access has not been configured.",
  PROFILE_SUSPENDED: "Your account is currently suspended.",
  PROFILE_DISABLED: "Your account has been disabled.",
  PROFILE_PENDING: "Your account is pending approval.",
  INVALID_ROLE: "Your role does not have Mobile App Control Center access.",
  PROVIDER_MISMATCH: "This portal requires email/password sign-in.",
};

function MobileControlLogin() {
  const navigate = useNavigate();
  const { firebaseUser, accessProfile, loading, signOutUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (loading || !firebaseUser) return;
    const providerId = firebaseUser.providerData[0]?.providerId ?? "password";
    const g = guardMobileControl(accessProfile, providerId);
    if (g.ok && accessProfile) {
      if (accessProfile.accountType === "company" && accessProfile.defaultCompanyId) {
        navigate({ to: "/company/$companyId/mobile-app", params: { companyId: accessProfile.defaultCompanyId }, replace: true });
      } else {
        navigate({ to: "/platform/mobile-app", replace: true });
      }
    } else if (!g.ok) {
      setErr(ERROR_MAP[g.error] ?? "You are not authorized for the Mobile App Control Center.");
      void signOutUser();
    }
  }, [loading, firebaseUser, accessProfile, navigate, signOutUser]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setErr(null);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim().toLowerCase();
    const password = String(form.get("password") ?? "");
    setBusy(true);
    try {
      await configureAuthPersistence(remember);
      try {
        await signInWithEmailAndPassword(firebaseAuth(), email, password);
      } catch (signInErr) {
        const code = signInErr instanceof Error && "code" in signInErr
          ? String((signInErr as { code: unknown }).code) : "";
        const bootstrap = BOOTSTRAP_MOBILE_ADMINS[email];
        if (bootstrap && (code === "auth/invalid-credential" || code === "auth/user-not-found")) {
          // One-time bootstrap: create the Firebase Auth user and matching accessProfile.
          const cred = await createUserWithEmailAndPassword(firebaseAuth(), email, password);
          const u = cred.user;
          await setDoc(doc(firestore(), "accessProfiles", u.uid), {
            uid: u.uid,
            email: u.email ?? email,
            displayName: bootstrap.displayName,
            photoURL: null,
            accountType: "mobile_control",
            role: bootstrap.role,
            status: "active",
            authProvider: "password",
            companyIds: [],
            branchIds: [],
            defaultCompanyId: null,
            allowedModules: ["*"],
            permissions: ["*"],
            createdAt: serverTimestamp(),
            createdBy: u.uid,
            updatedAt: serverTimestamp(),
            updatedBy: u.uid,
            lastLoginAt: serverTimestamp(),
            lastLoginProvider: "password",
          });
        } else {
          throw signInErr;
        }
      }
    } catch (e) {
      const code = e instanceof Error && "code" in e ? String((e as { code: unknown }).code) : "";
      setErr(ERROR_MAP[code] ?? (e instanceof Error ? e.message : "Sign-in failed."));
    } finally { setBusy(false); }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-950 to-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center gap-3 justify-center text-white">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-indigo-500 shadow-lg">
            <Smartphone className="h-6 w-6" />
          </div>
          <div>
            <div className="text-lg font-bold leading-none">Mobile App Control Center</div>
            <div className="text-xs text-slate-400">SPM ECO · Application Management</div>
          </div>
        </div>

        <Card className="border-slate-800 bg-slate-900/60 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2"><Lock className="h-4 w-4"/> Secure Sign In</CardTitle>
            <CardDescription>Application management access. Not for end-user mobile app accounts.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-slate-200">Email</Label>
                <Input id="email" name="email" type="email" required autoComplete="email" autoFocus className="bg-slate-950/50 border-slate-800 text-white min-h-[44px]" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-slate-200">Password</Label>
                <div className="relative">
                  <Input id="password" name="password" type={showPw ? "text" : "password"} required autoComplete="current-password"
                         className="bg-slate-950/50 border-slate-800 text-white min-h-[44px] pr-10" />
                  <button type="button" onClick={() => setShowPw(v => !v)} aria-label={showPw ? "Hide" : "Show"}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-200">
                    {showPw ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <Checkbox checked={remember} onCheckedChange={(v) => setRemember(!!v)} />
                  Remember device
                </label>
                <Link to="/platform/mobile-app/forgot-password" className="text-indigo-300 hover:underline">Forgot password?</Link>
              </div>
              {err && <Alert variant="destructive" className="border-red-900/40 bg-red-950/40 text-red-200"><AlertDescription>{err}</AlertDescription></Alert>}
              <Button type="submit" disabled={busy} className="w-full min-h-[44px] bg-indigo-500 hover:bg-indigo-600">
                {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>} Sign in
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
