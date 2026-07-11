import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/platform/forgot-password")({ component: ForgotPassword });

function ForgotPassword() {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    setBusy(true);
    try { await sendPasswordResetEmail(firebaseAuth(), email); }
    catch { /* never reveal existence */ }
    finally { setBusy(false); setDone(true); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center gap-3 justify-center text-white">
          <ShieldCheck className="h-6 w-6 text-primary" />
          <div><div className="text-lg font-bold leading-none">SPM ECO</div><div className="text-xs text-slate-400">Master Admin Platform</div></div>
        </div>
        <Card className="border-slate-800 bg-slate-900/60 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-white">Reset password</CardTitle>
            <CardDescription>Enter your administrator email. If an eligible account exists, a reset email will be sent.</CardDescription>
          </CardHeader>
          <CardContent>
            {done ? (
              <Alert className="border-green-900/40 bg-green-950/40 text-green-200">
                <AlertDescription>If an eligible account exists, a password reset email has been sent.</AlertDescription>
              </Alert>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-slate-200">Email</Label>
                  <Input id="email" name="email" type="email" required autoComplete="email" autoFocus className="bg-slate-950/50 border-slate-800 text-white min-h-[44px]" />
                </div>
                <Button type="submit" disabled={busy} className="w-full min-h-[44px]">
                  {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>} Send reset email
                </Button>
              </form>
            )}
            <div className="mt-4 text-center text-sm">
              <Link to="/platform/login" className="text-primary hover:underline">Back to sign in</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
