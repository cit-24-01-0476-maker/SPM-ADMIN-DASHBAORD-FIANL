import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/platform/roles")({ component: Roles });

const ROLES = [
  { key: "platform_super_admin", scope: "Platform", desc: "Full access to every subsystem, tenant, and privileged action.", perms: ["everything"] },
  { key: "platform_admin", scope: "Platform", desc: "Manage companies, users, mobile app, notifications.", perms: ["companies:*","users:*","mobile_app:*","notifications:send"] },
  { key: "platform_support", scope: "Platform", desc: "Read-only across tenants + support actions.", perms: ["companies:read","bookings:read","alerts:resolve"] },
  { key: "platform_analytics_viewer", scope: "Platform", desc: "Reports and analytics only.", perms: ["reports:read","revenue:read"] },
  { key: "company_owner", scope: "Company", desc: "Owner of a single tenant.", perms: ["company:*"] },
  { key: "company_admin", scope: "Company", desc: "Manage branches, operators, pricing, mobile app.", perms: ["branches:*","operators:*","pricing:*","mobile_app:read"] },
  { key: "branch_manager", scope: "Branch", desc: "Manage a specific branch operations.", perms: ["bookings:*","live_parking:*","alerts:resolve"] },
  { key: "parking_operator", scope: "Branch", desc: "Day-to-day gate + ANPR + bookings.", perms: ["bookings:write","anpr:*","gates:operate"] },
  { key: "security_officer", scope: "Branch", desc: "Security alerts and audit.", perms: ["alerts:*","audit:read"] },
  { key: "finance_officer", scope: "Company", desc: "Payments, refunds, financial reports.", perms: ["payments:*","reports:read","refund:approve"] },
  { key: "report_viewer", scope: "Company", desc: "Read-only reports.", perms: ["reports:read"] },
];

function Roles() {
  return (
    <ModuleShell title="Roles & Permissions" description="Role catalogue and permission mapping. Enforced in route guards, server functions and database policies — never only in the sidebar.">
      <div className="grid gap-3 lg:grid-cols-2">
        {ROLES.map(r => (
          <Card key={r.key}><CardContent className="p-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <code className="text-sm font-semibold">{r.key}</code>
              <Badge variant="outline">{r.scope}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{r.desc}</p>
            <div className="flex flex-wrap gap-1">
              {r.perms.map(p => <Badge key={p} variant="outline" className="text-[10px] font-mono">{p}</Badge>)}
            </div>
          </CardContent></Card>
        ))}
      </div>
    </ModuleShell>
  );
}
