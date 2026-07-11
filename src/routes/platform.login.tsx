import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { firebaseAuth, configureAuthPersistence } from "@/lib/firebase/client";
import { useAuth } from "@/lib/auth/AuthProvider";
import { guardPlatform } from "@/lib/auth/guards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Eye, EyeOff, Loader2, ShieldCheck, Layers, Lock } from "lucide-react";

export const Route = createFileRoute("/platform/login")({ component: PlatformLogin });

const ERROR_MAP: Record<string, string> = {
  "auth/invalid-credential": "Invalid email or password.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/user-disabled": "This administrator account has been disabled.",
  "auth/user-not-found": "Invalid email or password.",
  "auth/wrong-password": "Invalid email or password.",
  "auth/too-many-requests": "Too many attempts. Please try again in a moment.",
  "auth/network-request-failed": "Unable to connect to Firebase Authentication.",
  PROFILE_NOT_FOUND: "Your Firebase account exists, but platform access has not been configured.",
  PROFILE_SUSPENDED: "Your administrator account is currently suspended.",
  PROFILE_DISABLED: "Your administrator account has been disabled.",
  PROFILE_PENDING: "Your administrator account is pending approval.",
  WRONG_ACCOUNT_TYPE: "Your account is not authorized for the Master Admin Platform.",
  INVALID_ROLE: "Your account is not authorized for the Master Admin Platform.",
  PROVIDER_MISMATCH: "This portal requires email/password sign-in.",
};

function PlatformLogin() {
  const navigate = useNavigate();
  const { firebaseUser, accessProfile, loading, signOutUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (loading || !firebaseUser) return;
    const providerId = firebaseUser.providerData[0]?.providerId ?? "password";
    const g = guardPlatform(accessProfile, providerId);
    if (g.ok) {
      navigate({ to: "/platform/dashboard", replace: true });
    }
  }, [loading, firebaseUser, accessProfile, navigate]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLocalError(null);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setBusy(true);
    try {
      await configureAuthPersistence(remember);
      await signInWithEmailAndPassword(firebaseAuth(), email, password);
      // AuthProvider will hydrate the profile; the effect above handles redirect / error.
    } catch (e) {
      const code = e instanceof Error && "code" in e ? String((e as { code: unknown }).code) : "";
      setLocalError(ERROR_MAP[code] ?? (e instanceof Error ? e.message : "Sign-in failed."));
      await signOutUser().catch(() => {});
    } finally {
      setBusy(false);
    }
  };

  // Once profile hydrates, show any guard error inline
  useEffect(() => {
    if (loading || !firebaseUser) return;
    const providerId = firebaseUser.providerData[0]?.providerId ?? "password";
    const g = guardPlatform(accessProfile, providerId);
    if (!g.ok) {
      setLocalError(ERROR_MAP[g.error] ?? "You are not authorized for the Master Admin Platform.");
      void signOutUser();
    }
  }, [loading, firebaseUser, accessProfile, signOutUser]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center gap-3 justify-center">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lg">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="text-white">
            <div className="text-lg font-bold leading-none">SPM ECO</div>
            <div className="text-xs text-slate-400">Master Admin Platform</div>
          </div>
        </div>

        <Card className="border-slate-800 bg-slate-900/60 backdrop-blur">
          <CardHeader className="space-y-1">
            <CardTitle className="text-white flex items-center gap-2"><Lock className="h-4 w-4"/> Secure Sign In</CardTitle>
            <CardDescription>Authorized administrators only.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-slate-200">Email</Label>
                <Input id="email" name="email" type="email" required autoComplete="email" autoFocus
                       className="bg-slate-950/50 border-slate-800 text-white min-h-[44px]" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-slate-200">Password</Label>
                <div className="relative">
                  <Input id="password" name="password" type={showPw ? "text" : "password"} required
                         autoComplete="current-password"
                         className="bg-slate-950/50 border-slate-800 text-white min-h-[44px] pr-10" />
                  <button type="button" onClick={() => setShowPw(v => !v)}
                          aria-label={showPw ? "Hide password" : "Show password"}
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
                <Link to="/platform/forgot-password" className="text-primary hover:underline">Forgot password?</Link>
              </div>

              {localError && (
                <Alert variant="destructive" className="border-red-900/40 bg-red-950/40 text-red-200">
                  <AlertDescription>{localError}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" disabled={busy} className="w-full min-h-[44px]">
                {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                Sign in
              </Button>
            </form>

            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Layers className="h-3 w-3"/>
              <span>Company operators: <Link to="/company/login" className="underline hover:text-slate-300">Company login</Link></span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
