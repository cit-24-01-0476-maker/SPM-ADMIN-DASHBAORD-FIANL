import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/StatCard";
import { DEMO_COMPANIES, DEMO_BRANCHES, demoSlots } from "@/lib/demo";
import { Activity, Car, DoorOpen, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/platform/live-operations")({ component: LiveOps });

function LiveOps() {
  const branchStats = DEMO_BRANCHES.map(b => {
    const slots = demoSlots(b.companyId, b.id, Math.min(b.totalCapacity, 40));
    const occ = slots.filter(s => s.status==="occupied").length;
    return { ...b, occ, total: slots.length, pct: Math.round((occ/slots.length)*100) };
  });
  const totalOcc = branchStats.reduce((s,b)=>s+b.occ,0);
  const totalCap = branchStats.reduce((s,b)=>s+b.total,0);

  return (
    <ModuleShell title="Live Operations" description="Real-time state across every company and branch on the platform.">
      <div className="grid gap-3 sm:grid-cols-4">
        <StatCard label="Active branches" value={branchStats.filter(b=>b.enabled).length} icon={Activity} tone="success"/>
        <StatCard label="Vehicles on-site" value={totalOcc} icon={Car}/>
        <StatCard label="Occupancy" value={`${Math.round((totalOcc/totalCap)*100)}%`} icon={Car} tone="warning"/>
        <StatCard label="Active alerts" value={5} icon={AlertTriangle} tone="destructive"/>
      </div>
      <Card><CardHeader><CardTitle className="text-base">Branch occupancy</CardTitle></CardHeader>
        <CardContent className="grid gap-2">
          {branchStats.map(b => {
            const co = DEMO_COMPANIES.find(c=>c.id===b.companyId);
            return (
              <div key={b.id} className="rounded-md border p-3">
                <div className="flex items-center justify-between text-sm">
                  <div className="min-w-0"><p className="truncate font-medium">{b.name}</p><p className="text-xs text-muted-foreground">{co?.name}</p></div>
                  <div className="text-right"><div className="tabular-nums font-semibold">{b.occ}/{b.total}</div><Badge variant="outline" className="text-[10px]"><DoorOpen className="mr-1 h-3 w-3"/>Gates online</Badge></div>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-primary" style={{ width: `${b.pct}%` }}/>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </ModuleShell>
  );
}
