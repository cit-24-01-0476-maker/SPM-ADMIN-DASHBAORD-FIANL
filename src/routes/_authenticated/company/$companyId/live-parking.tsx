import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { demoSlots, DEMO_BRANCHES } from "@/lib/demo";
import type { SlotStatus } from "@/lib/types";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/company/$companyId/live-parking")({
  component: LiveParking,
});

const statusColor: Record<SlotStatus, string> = {
  available: "bg-success/20 text-success-foreground border-success/30",
  occupied: "bg-primary/25 text-primary-foreground border-primary/30",
  reserved: "bg-chart-5/25 border-chart-5/30",
  overstay: "bg-destructive/25 text-destructive-foreground border-destructive/30",
  staff: "bg-muted text-muted-foreground",
  delivery: "bg-warning/25 border-warning/30",
  disabled: "bg-muted text-muted-foreground opacity-50",
  maintenance: "bg-muted text-muted-foreground",
};

function LiveParking() {
  const { companyId } = useParams({ from: "/_authenticated/company/$companyId/live-parking" });
  const branches = DEMO_BRANCHES.filter((b) => b.companyId === companyId);
  const [branchId, setBranchId] = useState(branches[0]?.id ?? "");
  const [floor, setFloor] = useState<string>("all");

  const slots = useMemo(() => (branchId ? demoSlots(companyId, branchId, 60) : []), [companyId, branchId]);
  const floors = [...new Set(slots.map((s) => s.floor))];
  const filtered = floor === "all" ? slots : slots.filter((s) => s.floor === floor);

  const counts = filtered.reduce((acc, s) => { acc[s.status] = (acc[s.status] ?? 0) + 1; return acc; }, {} as Record<SlotStatus, number>);

  return (
    <ModuleShell
      title="Live Parking"
      description="Real-time slot occupancy. Filter by branch and floor. Click a slot to release, reserve, or reassign."
    >
      <div className="flex flex-wrap items-center gap-2">
        <Select value={branchId} onValueChange={setBranchId}>
          <SelectTrigger className="w-64"><SelectValue placeholder="Select branch" /></SelectTrigger>
          <SelectContent>{branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={floor} onValueChange={setFloor}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All floors</SelectItem>
            {floors.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="ml-auto flex flex-wrap gap-1.5 text-xs">
          {(Object.keys(counts) as SlotStatus[]).map((s) => (
            <Badge key={s} variant="outline" className={cn("capitalize", statusColor[s])}>{s.replace("_"," ")}: {counts[s]}</Badge>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12">
            {filtered.map((s) => (
              <div
                key={s.id}
                className={cn(
                  "flex aspect-square flex-col items-center justify-center rounded border p-1 text-center text-[10px]",
                  statusColor[s.status],
                )}
                title={`${s.floor}-${s.zone} · ${s.status}${s.vehiclePlate ? ` · ${s.vehiclePlate}` : ""}`}
              >
                <div className="font-semibold text-xs">{s.number}</div>
                <div className="truncate text-[9px] opacity-80">{s.floor}·{s.zone}</div>
              </div>
            ))}
            {filtered.length === 0 && <p className="col-span-full text-sm text-muted-foreground">No slots for this filter.</p>}
          </div>
        </CardContent>
      </Card>
    </ModuleShell>
  );
}
