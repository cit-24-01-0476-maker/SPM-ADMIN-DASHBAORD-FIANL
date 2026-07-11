import { createFileRoute, Outlet, Navigate, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth/AuthProvider";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { firebaseUser, loading } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading…</span>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    // Route to the correct login portal based on the requested prefix
    let to: "/platform/login" | "/company/login" | "/platform/mobile-app/login" = "/platform/login";
    if (pathname.startsWith("/company/")) to = "/company/login";
    else if (pathname.startsWith("/platform/mobile-app")) to = "/platform/mobile-app/login";
    return <Navigate to={to} replace />;
  }

  return <Outlet />;
}
