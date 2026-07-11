import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { demoAlerts } from "@/lib/demo";
import type { SecurityAlert } from "@/lib/types";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/company/$companyId/alerts")({ component: Alerts });

const tone: Record<SecurityAlert["severity"], string> = {
  critical: "border-destructive/40 bg-destructive/10 text-destructive-foreground",
  warning: "border-warning/40 bg-warning/10 text-warning-foreground",
  info: "bg-muted",
};

function Alerts() {
  const { companyId } = useParams({ from: "/_authenticated/company/$companyId/alerts" });
  const [rows, setRows] = useState<SecurityAlert[]>(() => demoAlerts(companyId));

  const resolve = (id: string) => {
    setRows((r) => r.map((a) => a.id === id ? { ...a, resolvedAt: new Date().toISOString() } : a));
    toast.success("Alert resolved");
  };
  const dismiss = (id: string) => {
    setRows((r) => r.filter((a) => a.id !== id));
    toast.info("Alert dismissed");
  };

  return (
    <ModuleShell title="Security Alerts" description="Blacklists, overstays, low-confidence ANPR, camera outages and manual gate overrides.">
      <div className="grid gap-3">
        {rows.map((a) => (
          <Card key={a.id} className={a.resolvedAt ? "opacity-70" : ""}>
            <CardContent className="p-4 flex items-start gap-3">
              <AlertTriangle className={`mt-0.5 h-5 w-5 shrink-0 ${a.severity==="critical"?"text-destructive":a.severity==="warning"?"text-warning":"text-muted-foreground"}`} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-medium">{a.title}</h3>
                  <Badge variant="outline" className={tone[a.severity]}>{a.severity}</Badge>
                  {a.resolvedAt && <Badge variant="outline" className="border-success/30 bg-success/10">Resolved</Badge>}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{a.description}</p>
                <p className="mt-1 text-xs text-muted-foreground">Branch {a.branchId} · {new Date(a.createdAt).toLocaleString()}</p>
              </div>
              {!a.resolvedAt && (
                <div className="flex flex-col gap-1">
                  <Button size="sm" variant="outline" onClick={() => resolve(a.id)}><CheckCircle2 className="mr-1 h-4 w-4" />Resolve</Button>
                  <Button size="sm" variant="ghost" onClick={() => dismiss(a.id)}><XCircle className="mr-1 h-4 w-4" />Dismiss</Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        {rows.length === 0 && <p className="text-sm text-muted-foreground">No active alerts.</p>}
      </div>
    </ModuleShell>
  );
}
