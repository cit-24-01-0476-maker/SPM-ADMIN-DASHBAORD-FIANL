import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { demoServices, type DemoService } from "@/lib/demo-extra";
import { RefreshCw, CheckCircle2, AlertTriangle, XCircle, HelpCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/platform/system-health")({ component: SystemHealth });

const tone: Record<DemoService["status"], string> = {
  healthy: "border-success/30 bg-success/10",
  warning: "border-warning/30 bg-warning/10",
  not_configured: "bg-muted",
  offline: "border-destructive/30 bg-destructive/10",
  error: "border-destructive/30 bg-destructive/10",
};
const icon: Record<DemoService["status"], typeof CheckCircle2> = {
  healthy: CheckCircle2, warning: AlertTriangle, not_configured: HelpCircle, offline: XCircle, error: XCircle,
};

function SystemHealth() {
  const [rows, setRows] = useState(() => demoServices());
  const refresh = () => { setRows(demoServices()); toast.success("Health rechecked"); };
  return (
    <ModuleShell title="System Health" description="Live status of every subsystem the platform depends on. Secrets are never displayed." actions={
      <Button size="sm" variant="outline" onClick={refresh}><RefreshCw className="mr-1 h-4 w-4"/>Recheck</Button>
    }>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map(s => {
          const Icon = icon[s.status];
          return (
            <Card key={s.key}>
              <CardContent className="p-4 flex items-start gap-3">
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${s.status==="healthy"?"text-success":s.status==="warning"?"text-warning":s.status==="offline"||s.status==="error"?"text-destructive":"text-muted-foreground"}`}/>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-medium">{s.label}</h3>
                    <Badge variant="outline" className={tone[s.status]}>{s.status.replace("_"," ")}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {s.latencyMs != null && <>Latency {s.latencyMs} ms</>}
                    {s.note && <> · {s.note}</>}
                    {s.latencyMs == null && !s.note && <>—</>}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </ModuleShell>
  );
}
