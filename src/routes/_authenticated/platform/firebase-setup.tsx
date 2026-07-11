import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { useAuth } from "@/lib/auth/AuthProvider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, AlertTriangle, HelpCircle, XCircle, Copy, ShieldAlert } from "lucide-react";
import { clientEnvMissing } from "@/lib/env/client";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/platform/firebase-setup")({ component: FirebaseSetup });

type Status = "configured" | "missing" | "warning" | "error" | "manual";
const statusMeta: Record<Status, { label: string; className: string; Icon: typeof CheckCircle2 }> = {
  configured: { label: "Configured", className: "border-success/30 bg-success/10 text-success", Icon: CheckCircle2 },
  missing:    { label: "Missing",    className: "border-destructive/30 bg-destructive/10 text-destructive", Icon: XCircle },
  warning:    { label: "Warning",    className: "border-warning/30 bg-warning/10 text-warning", Icon: AlertTriangle },
  error:      { label: "Error",      className: "border-destructive/30 bg-destructive/10 text-destructive", Icon: XCircle },
  manual:     { label: "Manual Firebase Console action required", className: "bg-muted", Icon: HelpCircle },
};

function copy(text: string, label: string) {
  navigator.clipboard.writeText(text).then(
    () => toast.success(`${label} copied`),
    () => toast.error("Clipboard unavailable"),
  );
}

function FirebaseSetup() {
  const { role, accountType } = useAuth();
  const isSuper = accountType === "platform" && role === "platform_super_admin";

  if (!isSuper) {
    return (
      <ModuleShell title="Firebase Setup Center">
        <Alert variant="destructive"><AlertDescription>Restricted to platform_super_admin.</AlertDescription></Alert>
      </ModuleShell>
    );
  }

  const missingClient = clientEnvMissing();
  const clientStatus: Status = missingClient.length === 0 ? "configured" : "missing";

  const rows: Array<{ label: string; status: Status; note?: string }> = [
    { label: "Firebase Web SDK client config", status: clientStatus, note: missingClient.length ? `Missing: ${missingClient.join(", ")}` : "All VITE_FIREBASE_* variables detected." },
    { label: "Email/Password provider", status: "manual", note: "Firebase Console → Authentication → Sign-in method → Email/Password." },
    { label: "Google provider", status: "manual", note: "Firebase Console → Authentication → Sign-in method → Google. Add your support email." },
    { label: "Authorized domains", status: "manual", note: "Firebase Console → Authentication → Settings → Authorized domains: add Lovable preview + production hostnames + custom domain." },
    { label: "Firestore database created", status: "manual", note: "Firebase Console → Firestore → Create database (production mode)." },
    { label: "Firestore rules deployed", status: "manual", note: "firestore.rules — default-deny with per-collection allow policies (no custom claims required)." },
    { label: "Firestore indexes deployed", status: "manual", note: "See firestore.indexes.json." },
    { label: "First master admin", status: "manual", note: "Visit /setup/create-first-admin once, then it self-locks via the setupLocks/firstAdmin sentinel document." },
  ];

  const deployCmd = "firebase deploy --only firestore:rules,firestore:indexes";
  const envVars = [
    "VITE_FIREBASE_API_KEY",
    "VITE_FIREBASE_AUTH_DOMAIN",
    "VITE_FIREBASE_PROJECT_ID",
    "VITE_FIREBASE_STORAGE_BUCKET",
    "VITE_FIREBASE_MESSAGING_SENDER_ID",
    "VITE_FIREBASE_APP_ID",
  ].join("\n");
  const domains = [
    "localhost (dev only)",
    "*.lovable.app (Lovable preview)",
    "project--<id>.lovable.app (Lovable production)",
    "your-custom-domain.com",
  ].join("\n");


  return (
    <ModuleShell
      title="Firebase Setup Center"
      description="Live configuration status for Firebase Authentication, Admin, and Firestore. Secret values are never revealed on this page."
    >
      <Alert>
        <ShieldAlert className="h-4 w-4" />
        <AlertDescription>
          If any private key was ever leaked (chat, email, screenshot), rotate it now:
          Firebase Console → Project Settings → Service Accounts → Manage keys → delete the exposed key and generate a new one. Update FIREBASE_ADMIN_PRIVATE_KEY in the secret manager.
        </AlertDescription>
      </Alert>

      <div className="grid gap-3 sm:grid-cols-2">
        {rows.map((r) => {
          const meta = statusMeta[r.status];
          return (
            <Card key={r.label}>
              <CardContent className="p-4 flex items-start gap-3">
                <meta.Icon className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-medium">{r.label}</h3>
                    <Badge variant="outline" className={meta.className}>{meta.label}</Badge>
                  </div>
                  {r.note && <p className="mt-1 text-xs text-muted-foreground">{r.note}</p>}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-base">Firestore deploy command</CardTitle></CardHeader>
          <CardContent>
            <pre className="rounded bg-muted p-2 text-xs overflow-x-auto">{deployCmd}</pre>
            <Button size="sm" variant="outline" className="mt-2" onClick={() => copy(deployCmd, "Command")}>
              <Copy className="mr-1 h-3 w-3"/>Copy
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Required env variables</CardTitle></CardHeader>
          <CardContent>
            <pre className="rounded bg-muted p-2 text-xs overflow-x-auto">{envVars}</pre>
            <Button size="sm" variant="outline" className="mt-2" onClick={() => copy(envVars, "Env var names")}>
              <Copy className="mr-1 h-3 w-3"/>Copy names
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Authorized domains checklist</CardTitle></CardHeader>
          <CardContent>
            <pre className="rounded bg-muted p-2 text-xs overflow-x-auto">{domains}</pre>
            <Button size="sm" variant="outline" className="mt-2" onClick={() => copy(domains, "Checklist")}>
              <Copy className="mr-1 h-3 w-3"/>Copy
            </Button>
          </CardContent>
        </Card>
      </div>
    </ModuleShell>
  );
}
