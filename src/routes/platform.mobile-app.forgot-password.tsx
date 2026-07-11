import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Smartphone } from "lucide-react";

export const Route = createFileRoute("/platform/mobile-app/forgot-password")({ component: MobileForgot });

function MobileForgot() {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try { await sendPasswordResetEmail(firebaseAuth(), String(form.get("email") ?? "").trim()); } catch {}
    setBusy(false); setDone(true);
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-950 to-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center gap-3 justify-center text-white">
          <Smartphone className="h-6 w-6 text-indigo-400" />
          <div><div className="text-lg font-bold">Mobile App Control Center</div></div>
        </div>
        <Card className="border-slate-800 bg-slate-900/60">
          <CardHeader><CardTitle className="text-white">Reset password</CardTitle><CardDescription>If an eligible account exists, we'll send a reset email.</CardDescription></CardHeader>
          <CardContent>
            {done ? (
              <Alert className="border-green-900/40 bg-green-950/40 text-green-200"><AlertDescription>If an eligible account exists, a password reset email has been sent.</AlertDescription></Alert>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4">
                <div className="space-y-1.5"><Label htmlFor="email" className="text-slate-200">Email</Label>
                  <Input id="email" name="email" type="email" required autoComplete="email" className="bg-slate-950/50 border-slate-800 text-white min-h-[44px]"/></div>
                <Button type="submit" disabled={busy} className="w-full min-h-[44px] bg-indigo-500 hover:bg-indigo-600">{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}Send reset email</Button>
              </form>
            )}
            <div className="mt-4 text-center text-sm"><Link to="/platform/mobile-app/login" className="text-indigo-300 hover:underline">Back to sign in</Link></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
