import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { demoAudit } from "@/lib/demo-extra";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/_authenticated/platform/audit-logs")({ component: AuditLogs });

const sev = { info: "bg-muted", warn: "border-warning/30 bg-warning/10", critical: "border-destructive/30 bg-destructive/10" };

function AuditLogs() {
  const [rows] = useState(() => demoAudit());
  const [q, setQ] = useState("");
  const filtered = useMemo(() => rows.filter(r => !q || (r.actor+" "+r.action+" "+r.target).toLowerCase().includes(q.toLowerCase())), [rows,q]);
  return (
    <ModuleShell title="Audit Logs" description="Every sensitive action across the platform. Passwords, tokens and card details are never logged.">
      <div className="flex items-center gap-2">
        <div className="relative max-w-sm flex-1"><Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/>
          <Input className="pl-8" placeholder="Search actor, action, target…" value={q} onChange={(e)=>setQ(e.target.value)}/>
        </div>
      </div>
      <Card><CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr><th className="p-3">When</th><th className="p-3">Actor</th><th className="p-3">Action</th><th className="p-3">Target</th><th className="p-3">Scope</th><th className="p-3">Severity</th></tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id} className="border-t">
                  <td className="p-3 text-xs text-muted-foreground">{new Date(r.at).toLocaleString()}</td>
                  <td className="p-3">{r.actor}</td>
                  <td className="p-3 font-mono text-xs">{r.action}</td>
                  <td className="p-3">{r.target}</td>
                  <td className="p-3 capitalize">{r.scope}</td>
                  <td className="p-3"><Badge variant="outline" className={sev[r.severity]}>{r.severity}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent></Card>
    </ModuleShell>
  );
}
