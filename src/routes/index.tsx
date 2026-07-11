import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth/AuthProvider";
import { Layers } from "lucide-react";

export const Route = createFileRoute("/")({
  component: IndexRouter,
});

function IndexRouter() {
  const { loading, firebaseUser, accessProfile } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Layers className="h-5 w-5 animate-pulse text-primary" />
          <span>Loading SPM ECO…</span>
        </div>
      </div>
    );
  }

  if (!firebaseUser) return <Navigate to="/platform/login" replace />;

  if (!accessProfile || accessProfile.status !== "active") {
    return <Navigate to="/onboarding" replace />;
  }

  if (accessProfile.accountType === "platform") {
    return <Navigate to="/platform/dashboard" replace />;
  }
  if (accessProfile.accountType === "mobile_control") {
    return <Navigate to="/platform/mobile-app" replace />;
  }
  if (accessProfile.accountType === "company" && accessProfile.defaultCompanyId) {
    return <Navigate to="/company/$companyId/dashboard" params={{ companyId: accessProfile.defaultCompanyId }} replace />;
  }
  return <Navigate to="/onboarding" replace />;
}
