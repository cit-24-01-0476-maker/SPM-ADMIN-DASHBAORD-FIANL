import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { demoSlots, demoBookings, DEMO_BRANCHES } from "@/lib/demo";
import { Car, CalendarClock, Wallet, ShieldAlert, MapPin, Store, DoorOpen, Users } from "lucide-react";

export const Route = createFileRoute("/_authenticated/company/$companyId/dashboard")({
  component: CompanyDashboard,
});

function CompanyDashboard() {
  const { companyId } = useParams({ from: "/_authenticated/company/$companyId/dashboard" });
  const branches = DEMO_BRANCHES.filter((b) => b.companyId === companyId);
  const slots = branches.flatMap((b) => demoSlots(companyId, b.id, 40));
  const totals = {
    total: slots.length,
    available: slots.filter((s) => s.status === "available").length,
    occupied: slots.filter((s) => s.status === "occupied").length,
    reserved: slots.filter((s) => s.status === "reserved").length,
    overstay: slots.filter((s) => s.status === "overstay").length,
  };
  const bookings = demoBookings(companyId);

  return (
    <ModuleShell
      title="Company Operational Dashboard"
      description="Real-time occupancy, bookings, revenue, and alerts scoped to this company only."
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total slots" value={totals.total} icon={Car} />
        <StatCard label="Available" value={totals.available} icon={Car} tone="success" />
        <StatCard label="Occupied" value={totals.occupied} icon={Car} tone="warning" />
        <StatCard label="Reserved" value={totals.reserved} icon={Car} />
        <StatCard label="Active bookings" value={bookings.length} icon={CalendarClock} />
        <StatCard label="Vehicles today" value={314} icon={Car} />
        <StatCard label="Revenue today" value="LKR 128,900" icon={Wallet} tone="success" />
        <StatCard label="Overstays" value={totals.overstay} icon={ShieldAlert} tone="warning" />
        <StatCard label="Active sessions" value={92} icon={CalendarClock} />
        <StatCard label="Retail overstays" value={6} icon={Store} />
        <StatCard label="Entry gate" value="Online" icon={DoorOpen} tone="success" />
        <StatCard label="Exit gate" value="Online" icon={DoorOpen} tone="success" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Branches</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {branches.map((b) => {
              const bSlots = demoSlots(companyId, b.id, 40);
              const occ = bSlots.filter((s) => s.status === "occupied").length;
              return (
                <div key={b.id} className="flex items-center justify-between rounded-md border p-2 text-sm">
                  <div className="min-w-0 flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{b.name}</p>
                      <p className="truncate text-xs text-muted-foreground">Cap {b.totalCapacity}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold tabular-nums">{occ}/{bSlots.length}</div>
                    <div className="text-xs text-muted-foreground">{Math.round((occ/bSlots.length)*100)}% occ.</div>
                  </div>
                </div>
              );
            })}
            {branches.length === 0 && <p className="text-sm text-muted-foreground">No branches yet. Add one from Branches.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Recent bookings</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {bookings.slice(0, 6).map((b) => (
              <div key={b.id} className="flex items-center justify-between text-sm">
                <div className="min-w-0 flex items-center gap-2">
                  <Users className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="truncate">{b.customerName}</p>
                    <p className="truncate text-xs text-muted-foreground">{b.vehiclePlate} · Slot {b.slotNumber}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="capitalize">{b.status.replace("_"," ")}</div>
                  <div className="text-xs text-muted-foreground">{b.currency} {b.amount}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </ModuleShell>
  );
}
