import { createFileRoute, Link, useParams, Outlet, useRouterState, Navigate } from "@tanstack/react-router";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { TopBar } from "@/components/TopBar";
import { companyNav } from "@/lib/nav";
import { useAuth } from "@/lib/auth/AuthProvider";
import { DEMO_COMPANIES } from "@/lib/demo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { COMPANY_ROLES } from "@/lib/auth/types";

export const Route = createFileRoute("/_authenticated/company/$companyId")({
  component: CompanyLayout,
});

const COMPANY_ROLE_SET = new Set<string>(COMPANY_ROLES);

function CompanyLayout() {
  const { companyId } = useParams({ from: "/_authenticated/company/$companyId" });
  const { firebaseUser, accessProfile } = useAuth();
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  if (!firebaseUser || !accessProfile) return <Navigate to="/company/login" replace />;

  // Platform admins may impersonate any company. Company users must have this companyId.
  const isPlatformAdmin =
    accessProfile.accountType === "platform" &&
    (accessProfile.role === "platform_super_admin" ||
      accessProfile.role === "platform_admin" ||
      accessProfile.role === "platform_support");
  const isCompanyMember =
    accessProfile.accountType === "company" &&
    accessProfile.status === "active" &&
    accessProfile.authProvider === "google.com" &&
    COMPANY_ROLE_SET.has(accessProfile.role) &&
    accessProfile.companyIds.includes(companyId);

  if (!isPlatformAdmin && !isCompanyMember) {
    return (
      <div className="grid min-h-screen place-items-center p-4">
        <Card className="max-w-md">
          <CardHeader><CardTitle>Company not accessible</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Your account does not have access to this company.</p>
            <div className="flex gap-2">
              <Button asChild variant="outline"><Link to="/company/login">Try a different account</Link></Button>
              <Button asChild variant="ghost"><Link to="/">Home</Link></Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Demo fallback (until real company docs exist in Firestore)
  const company = DEMO_COMPANIES.find((c) => c.id === companyId) ?? {
    id: companyId, name: companyId, code: companyId.slice(0, 6).toUpperCase(), status: "active",
  };

  const crumb = pathname.split("/").filter(Boolean).slice(3).join(" / ") || "Dashboard";

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full flex-col">
        {isPlatformAdmin && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-warning/15 px-3 py-1.5 text-xs">
            <span className="truncate">
              <strong>Viewing company dashboard as Platform Administrator</strong>
              {" — "}company: {company.name}
            </span>
            <Button asChild variant="ghost" size="sm" className="h-7 gap-1 text-xs">
              <Link to="/platform/companies"><LogOut className="h-3 w-3" />Exit company view</Link>
            </Button>
          </div>
        )}
        <div className="flex flex-1 w-full">
          <AppSidebar title={company.name} subtitle={`Company · ${company.code}`} nav={companyNav(companyId)} />
          <SidebarInset>
            <TopBar
              context={<span>Company · <strong className="text-foreground">{company.name}</strong> · <span className="capitalize">{crumb.replace(/-/g," ")}</span></span>}
              right={<Badge variant="outline" className="capitalize hidden sm:inline-flex">{company.status}</Badge>}
            />
            <Outlet />
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
