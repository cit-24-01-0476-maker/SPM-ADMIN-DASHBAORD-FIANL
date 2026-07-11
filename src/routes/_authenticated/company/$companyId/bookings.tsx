import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { demoBookings } from "@/lib/demo";
import type { Booking } from "@/lib/types";
import { useMemo, useState } from "react";
import { Search, CheckCircle2, XCircle, QrCode, LogIn, LogOut, StickyNote } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/company/$companyId/bookings")({
  component: Bookings,
});

const tone: Record<Booking["status"], string> = {
  confirmed: "border-primary/30 bg-primary/10",
  checked_in: "border-success/30 bg-success/10",
  completed: "bg-muted",
  cancelled: "border-destructive/30 bg-destructive/10",
  no_show: "border-warning/30 bg-warning/10",
};
const payTone: Record<Booking["paymentStatus"], string> = {
  paid: "border-success/30 bg-success/10",
  pending: "border-warning/30 bg-warning/10",
  failed: "border-destructive/30 bg-destructive/10",
  refunded: "bg-muted",
};

function Bookings() {
  const { companyId } = useParams({ from: "/_authenticated/company/$companyId/bookings" });
  const [rows, setRows] = useState<Booking[]>(() => demoBookings(companyId));
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("all");

  const filtered = useMemo(() => rows.filter((b) => {
    if (status !== "all" && b.status !== status) return false;
    const t = q.toLowerCase();
    return !t || b.customerName.toLowerCase().includes(t) || b.vehiclePlate.toLowerCase().includes(t) || b.id.includes(t);
  }), [rows, q, status]);

  const update = (id: string, patch: Partial<Booking>, msg: string) => {
    setRows((r) => r.map((b) => b.id === id ? { ...b, ...patch } : b));
    toast.success(msg);
  };

  return (
    <ModuleShell
      title="Bookings"
      description="Reservations across this company's branches. Confirm, extend, cancel, generate QR, and mark check-in / checkout."
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search customer, plate, ID…" className="pl-8" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="checked_in">Checked in</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <span className="ml-auto text-xs text-muted-foreground">{filtered.length} of {rows.length}</span>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="p-3">Booking</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Vehicle</th>
                  <th className="p-3">Slot</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id} className="border-t">
                    <td className="p-3 font-mono text-xs">{b.id.slice(-8)}</td>
                    <td className="p-3">{b.customerName}</td>
                    <td className="p-3 font-mono">{b.vehiclePlate}</td>
                    <td className="p-3">{b.slotNumber}</td>
                    <td className="p-3"><Badge variant="outline" className={tone[b.status]}>{b.status.replace("_"," ")}</Badge></td>
                    <td className="p-3"><Badge variant="outline" className={payTone[b.paymentStatus]}>{b.paymentStatus}</Badge></td>
                    <td className="p-3 text-right tabular-nums">{b.currency} {b.amount}</td>
                    <td className="p-3">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" title="Check in" onClick={() => update(b.id, { status: "checked_in" }, "Checked in")}><LogIn className="h-4 w-4" /></Button>
                        <Button size="icon" variant="ghost" title="Checkout" onClick={() => update(b.id, { status: "completed" }, "Checked out")}><LogOut className="h-4 w-4" /></Button>
                        <Button size="icon" variant="ghost" title="QR" onClick={() => toast.info("QR ticket generated (demo)")}><QrCode className="h-4 w-4" /></Button>
                        <Button size="icon" variant="ghost" title="Note" onClick={() => toast.info("Add note (demo)")}><StickyNote className="h-4 w-4" /></Button>
                        <Button size="icon" variant="ghost" title="Confirm" onClick={() => update(b.id, { status: "confirmed" }, "Confirmed")}><CheckCircle2 className="h-4 w-4" /></Button>
                        <Button size="icon" variant="ghost" title="Cancel" onClick={() => update(b.id, { status: "cancelled" }, "Cancelled")}><XCircle className="h-4 w-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={8} className="p-6 text-center text-muted-foreground">No bookings match.</td></tr>}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </ModuleShell>
  );
}
