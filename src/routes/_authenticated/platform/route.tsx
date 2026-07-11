import { createFileRoute, Outlet, Link, useRouterState, Navigate } from "@tanstack/react-router";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { TopBar } from "@/components/TopBar";
import { platformNav } from "@/lib/nav";
import { useAuth } from "@/lib/auth/AuthProvider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PLATFORM_ROLES, MOBILE_CONTROL_ROLES } from "@/lib/auth/types";

export const Route = createFileRoute("/_authenticated/platform")({ component: PlatformLayout });

const PLATFORM_ROLE_SET = new Set<string>(PLATFORM_ROLES);
const MOBILE_ROLE_SET = new Set<string>(MOBILE_CONTROL_ROLES);

function PlatformLayout() {
  const { firebaseUser, accessProfile, signOutUser } = useAuth();
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const isMobileControlSubtree = pathname.startsWith("/platform/mobile-app");

  if (!firebaseUser || !accessProfile) return <Navigate to="/platform/login" replace />;

  // Mobile-app subtree accepts platform + mobile_control + company admins with mobile access
  const roleOk = isMobileControlSubtree
    ? MOBILE_ROLE_SET.has(accessProfile.role)
    : accessProfile.accountType === "platform" && PLATFORM_ROLE_SET.has(accessProfile.role);

  if (!roleOk || accessProfile.status !== "active") {
    return <AccessDenied onSignOut={signOutUser} isMobile={isMobileControlSubtree} />;
  }

  // Provider check: password required for platform + mobile-control
  if (accessProfile.authProvider !== "password" && accessProfile.accountType !== "company") {
    return <AccessDenied onSignOut={signOutUser} isMobile={isMobileControlSubtree} reason="Provider mismatch" />;
  }

  const crumb = pathname.replace(/^\/platform\/?/, "").split("/").filter(Boolean).join(" / ") || "Central Dashboard";

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar title="SPM ECO" subtitle="Master Admin" nav={platformNav()} />
        <SidebarInset>
          <TopBar context={<span className="capitalize">Platform · {crumb.replace(/-/g," ")}</span>} />
          <div className="min-w-0"><Outlet /></div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

function AccessDenied({ onSignOut, isMobile, reason }: { onSignOut: () => Promise<void>; isMobile: boolean; reason?: string }) {
  return (
    <div className="grid min-h-screen place-items-center p-4">
      <Card className="max-w-md">
        <CardHeader><CardTitle>Access denied</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>{reason ?? "Your account does not have the required role for this portal."}</p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onSignOut}>Sign out</Button>
            <Link to={isMobile ? "/platform/mobile-app/login" : "/platform/login"} className="text-primary underline self-center text-sm">Try a different account</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
