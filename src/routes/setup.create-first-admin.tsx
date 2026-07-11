import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, writeBatch } from "firebase/firestore";
import { firebaseAuth, firestore } from "@/lib/firebase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, ShieldAlert, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/setup/create-first-admin")({ component: CreateFirstAdmin });

/**
 * First-time bootstrap page.
 *
 * Flow:
 *  1. Admin creates a Firebase Auth email/password user in the Firebase Console.
 *  2. Admin signs in on this page with that account.
 *  3. This page writes:
 *       accessProfiles/{uid}            → platform_super_admin profile (active)
 *       system/bootstrap                → sentinel doc that locks this page forever
 *
 * Firestore security rules only allow this pair of writes while system/bootstrap
 * does NOT exist. After it exists, this page is permanently disabled.
 */
function CreateFirstAdmin() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [locked, setLocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const snap = await getDoc(doc(firestore(), "setupLocks", "firstAdmin"));
        setLocked(snap.exists());
      } catch {
        setLocked(false);
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setErr(null); setBusy(true);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const displayName = String(form.get("displayName") ?? "").trim();
    try {
      const cred = await signInWithEmailAndPassword(firebaseAuth(), email, password);
      const user = cred.user;

      const batch = writeBatch(firestore());
      batch.set(doc(firestore(), "accessProfiles", user.uid), {
        uid: user.uid,
        email: user.email ?? email,
        displayName: displayName || user.displayName || email,
        photoURL: user.photoURL ?? null,
        accountType: "platform",
        role: "platform_super_admin",
        status: "active",
        authProvider: "password",
        companyIds: [],
        branchIds: [],
        defaultCompanyId: null,
        allowedModules: ["*"],
        permissions: ["*"],
        createdAt: serverTimestamp(),
        createdBy: user.uid,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
        lastLoginAt: serverTimestamp(),
        lastLoginProvider: "password",
      });
      batch.set(doc(firestore(), "setupLocks", "firstAdmin"), {
        locked: true,
        adminUid: user.uid,
        createdAt: serverTimestamp(),
      });
      await batch.commit();

      // Best-effort audit
      try {
        await setDoc(doc(firestore(), "auditLogs", `${Date.now()}-${user.uid}`), {
          actorUid: user.uid,
          action: "bootstrap.create_first_admin",
          createdAt: serverTimestamp(),
          companyId: null,
        });
      } catch { /* ignore */ }

      setDone(true);
      setTimeout(() => navigate({ to: "/platform/dashboard", replace: true }), 1500);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Setup failed";
      setErr(msg);
    } finally { setBusy(false); }
  };

  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-950 text-slate-300">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <Card className="border-amber-800/40 bg-slate-900/60">
          <CardHeader>
            <div className="flex items-center gap-2 text-amber-400">
              <ShieldAlert className="h-5 w-5"/>
              <span className="text-xs uppercase tracking-wider">One-time setup</span>
            </div>
            <CardTitle className="text-white">Create First Master Admin</CardTitle>
            <CardDescription>
              Sign in with an existing Firebase Auth email/password account. This will create your
              platform_super_admin profile and permanently disable this setup page.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {locked ? (
              <Alert className="border-slate-800 bg-slate-950/40 text-slate-200">
                <AlertDescription>
                  The first master admin has already been created. This setup page is permanently disabled.
                </AlertDescription>
              </Alert>
            ) : done ? (
              <Alert className="border-green-900/40 bg-green-950/40 text-green-200">
                <CheckCircle2 className="h-4 w-4"/>
                <AlertDescription>Master admin profile created. Redirecting…</AlertDescription>
              </Alert>
            ) : (
              <form onSubmit={onSubmit} className="space-y-3">
                <p className="rounded-md border border-slate-800 bg-slate-950/40 p-3 text-xs text-slate-400">
                  Create the Firebase Authentication user first in the Firebase Console
                  (Authentication → Users → Add user), then sign in below.
                </p>
                <div className="space-y-1.5">
                  <Label className="text-slate-200">Email</Label>
                  <Input name="email" type="email" required autoComplete="email"
                         className="bg-slate-950/50 border-slate-800 text-white"/>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-slate-200">Password</Label>
                  <Input name="password" type="password" required autoComplete="current-password"
                         className="bg-slate-950/50 border-slate-800 text-white"/>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-slate-200">Display name (optional)</Label>
                  <Input name="displayName" className="bg-slate-950/50 border-slate-800 text-white"/>
                </div>
                {err && <Alert variant="destructive" className="border-red-900/40 bg-red-950/40 text-red-200"><AlertDescription>{err}</AlertDescription></Alert>}
                <Button type="submit" disabled={busy} className="w-full">
                  {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}Create master admin
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
