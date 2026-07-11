import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/platform/api")({ component: Api });

const groups = [
  { title: "Platform", endpoints: [
    "GET  /api/platform/dashboard",
    "GET  /api/platform/companies",
    "POST /api/platform/companies",
    "GET  /api/platform/companies/:id",
    "POST /api/platform/companies/:id/activate",
    "POST /api/platform/companies/:id/suspend",
  ]},
  { title: "Company", endpoints: [
    "GET  /api/companies/:id/dashboard",
    "GET  /api/companies/:id/live-parking",
    "GET  /api/companies/:id/bookings",
    "POST /api/companies/:id/bookings",
    "PATCH /api/companies/:id/bookings/:bid",
    "GET  /api/companies/:id/anpr/events",
    "POST /api/companies/:id/gates/:gid/open",
    "GET  /api/companies/:id/payments",
    "POST /api/companies/:id/payments/:pid/refund",
  ]},
  { title: "Mobile", endpoints: [
    "GET  /api/mobile/config",
    "GET  /api/mobile/companies",
    "GET  /api/mobile/companies/:id/config",
    "GET  /api/mobile/companies/:id/branches",
    "GET  /api/mobile/companies/:id/availability",
    "GET  /api/mobile/companies/:id/pricing",
  ]},
  { title: "Realtime channels", endpoints: [
    "ws  platform:global",
    "ws  company:{companyId}",
    "ws  branch:{branchId}",
    "ws  booking:{bookingId}",
    "ws  gate:{gateId}",
  ]},
];

function Api() {
  return (
    <ModuleShell title="API Management" description="Contracts the operator API and realtime layer will implement. Frontend service modules are ready to consume them.">
      <div className="grid gap-3 lg:grid-cols-2">
        {groups.map(g => (
          <Card key={g.title}>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="text-base">{g.title}</CardTitle>
              <Badge variant="outline">contract</Badge>
            </CardHeader>
            <CardContent>
              <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs">{g.endpoints.join("\n")}</pre>
            </CardContent>
          </Card>
        ))}
      </div>
    </ModuleShell>
  );
}
