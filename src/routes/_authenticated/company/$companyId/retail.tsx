import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/StatCard";
import { demoRetail } from "@/lib/demo-extra";
import { Store, Clock, Wallet, DoorOpen } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/company/$companyId/retail")({ component: Retail });

function Retail() {
  const [rows, setRows] = useState(() => demoRetail());
  const overstays = rows.filter(r => r.overstayMinutes > 0).length;
  const revenue = rows.reduce((s, r) => s + (r.paid ? r.charge : 0), 0);
  const pay = (id: string) => { setRows(rs => rs.map(r => r.id===id?{...r,paid:true}:r)); toast.success("Payment recorded"); };
  const openGate = (id: string) => { setRows(rs => rs.map(r => r.id===id?{...r,gate:"opened"}:r)); toast.success("Exit approved"); };

  return (
    <ModuleShell title="Retail Parking" description="Free-tier retail with automatic overstay detection, QR payment and exit approval.">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Active vehicles" value={rows.length} icon={Store} />
        <StatCard label="Overstays" value={overstays} icon={Clock} tone="warning" />
        <StatCard label="Retail revenue" value={`LKR ${revenue.toLocaleString()}`} icon={Wallet} tone="success" />
      </div>
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                <tr><th className="p-3">Vehicle</th><th className="p-3">Branch</th><th className="p-3">Duration</th><th className="p-3">Overstay</th><th className="p-3 text-right">Charge</th><th className="p-3">Payment</th><th className="p-3">Gate</th><th className="p-3 text-right">Actions</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const dur = Math.round((Date.now() - new Date(r.entryAt).getTime())/60000);
                  return (
                    <tr key={r.id} className="border-t">
                      <td className="p-3 font-mono">{r.vehicle}</td>
                      <td className="p-3">{r.branchId}</td>
                      <td className="p-3 tabular-nums">{dur} min</td>
                      <td className="p-3 tabular-nums">{r.overstayMinutes ? <span className="text-warning">{r.overstayMinutes} min</span> : "—"}</td>
                      <td className="p-3 text-right tabular-nums">{r.charge ? `LKR ${r.charge}` : "Free"}</td>
                      <td className="p-3">{r.paid ? <Badge variant="outline" className="border-success/30 bg-success/10">Paid</Badge> : r.charge ? <Badge variant="outline" className="border-warning/30 bg-warning/10">Due</Badge> : <Badge variant="outline">—</Badge>}</td>
                      <td className="p-3">{r.gate === "opened" ? <Badge variant="outline" className="border-success/30 bg-success/10"><DoorOpen className="mr-1 h-3 w-3"/>Opened</Badge> : <Badge variant="outline">Closed</Badge>}</td>
                      <td className="p-3">
                        <div className="flex justify-end gap-1">
                          {r.charge > 0 && !r.paid && <Button size="sm" variant="ghost" onClick={() => pay(r.id)}>Mark paid</Button>}
                          {r.gate === "closed" && <Button size="sm" variant="ghost" onClick={() => openGate(r.id)}>Approve exit</Button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </ModuleShell>
  );
}
