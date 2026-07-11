import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/AuthProvider";

export const Route = createFileRoute("/_authenticated/onboarding")({
  component: Onboarding,
});

function Onboarding() {
  const { accessProfile, errorMessage, signOutUser, firebaseUser } = useAuth();
  return (
    <div className="grid min-h-screen place-items-center p-4">
      <Card className="max-w-lg">
        <CardHeader><CardTitle>Access not configured</CardTitle></CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>You're signed in as <strong className="text-foreground">{firebaseUser?.email ?? "unknown"}</strong>, but no active access profile is linked to your Firebase account yet.</p>
          {errorMessage && <p className="text-xs">Reason: <code>{errorMessage}</code></p>}
          {accessProfile?.status === "pending" && <p>Your invitation is pending administrator approval.</p>}
          {accessProfile?.status === "suspended" && <p>Your account is currently suspended.</p>}
          {accessProfile?.status === "disabled" && <p>Your account has been disabled.</p>}
          <p>Ask a platform administrator to invite you or configure your role.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => signOutUser()}>Sign out</Button>
            <Button asChild variant="ghost"><Link to="/platform/login">Master Admin sign in</Link></Button>
            <Button asChild variant="ghost"><Link to="/company/login">Company sign in</Link></Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
