import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { StatCard } from "@/components/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { demoPayments, type DemoPayment } from "@/lib/demo-extra";
import { Search, Download, RotateCcw, Undo2, Wallet, CreditCard, Banknote, QrCode } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/company/$companyId/payments")({ component: Payments });

const methodIcon = { card: CreditCard, wallet: Wallet, cash: Banknote, qr: QrCode };
const statusTone: Record<DemoPayment["status"], string> = {
  captured: "border-success/30 bg-success/10",
  pending: "border-warning/30 bg-warning/10",
  failed: "border-destructive/30 bg-destructive/10",
  refunded: "bg-muted",
};

function Payments() {
  const { companyId } = useParams({ from: "/_authenticated/company/$companyId/payments" });
  const [rows, setRows] = useState(() => demoPayments(companyId));
  const [q, setQ] = useState("");
  const filtered = useMemo(() => rows.filter((p) =>
    !q || p.reference.toLowerCase().includes(q.toLowerCase()) || p.vehicle.toLowerCase().includes(q.toLowerCase()) || p.customer.toLowerCase().includes(q.toLowerCase()),
  ), [rows, q]);
  const totalCaptured = rows.filter(r => r.status === "captured").reduce((s,r)=>s+r.amount,0);
  const totalPending = rows.filter(r => r.status === "pending").length;
  const totalFailed = rows.filter(r => r.status === "failed").length;

  const act = (id: string, patch: Partial<DemoPayment>, msg: string) => {
    setRows((r) => r.map((p) => p.id === id ? { ...p, ...patch } : p));
    toast.success(msg);
  };

  return (
    <ModuleShell title="Payments" description="All transactions across this company. Financial operations are role-gated.">
      <div className="grid gap-3 sm:grid-cols-4">
        <StatCard label="Captured today" value={`LKR ${totalCaptured.toLocaleString()}`} icon={Wallet} tone="success" />
        <StatCard label="Pending" value={totalPending} icon={CreditCard} tone="warning" />
        <StatCard label="Failed" value={totalFailed} icon={CreditCard} tone="destructive" />
        <StatCard label="Transactions" value={rows.length} icon={CreditCard} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-8" placeholder="Search reference, plate, customer…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Button variant="outline" size="sm" onClick={() => toast.info("Export queued (demo)")}><Download className="mr-1 h-4 w-4" />Export</Button>
      </div>
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                <tr><th className="p-3">Reference</th><th className="p-3">Customer</th><th className="p-3">Vehicle</th><th className="p-3">Method</th><th className="p-3">Status</th><th className="p-3 text-right">Amount</th><th className="p-3">When</th><th className="p-3 text-right">Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const Icon = methodIcon[p.method];
                  return (
                    <tr key={p.id} className="border-t">
                      <td className="p-3 font-mono text-xs">{p.reference}</td>
                      <td className="p-3">{p.customer}</td>
                      <td className="p-3 font-mono">{p.vehicle}</td>
                      <td className="p-3"><span className="inline-flex items-center gap-1 capitalize"><Icon className="h-3.5 w-3.5" />{p.method}</span></td>
                      <td className="p-3"><Badge variant="outline" className={statusTone[p.status]}>{p.status}</Badge></td>
                      <td className="p-3 text-right tabular-nums">{p.currency} {p.amount}</td>
                      <td className="p-3 text-xs text-muted-foreground">{new Date(p.at).toLocaleString()}</td>
                      <td className="p-3">
                        <div className="flex justify-end gap-1">
                          {p.status === "failed" && <Button size="sm" variant="ghost" onClick={() => act(p.id, { status: "captured" }, "Retried")}><RotateCcw className="mr-1 h-3.5 w-3.5" />Retry</Button>}
                          {p.status === "captured" && <Button size="sm" variant="ghost" onClick={() => act(p.id, { status: "refunded" }, "Refunded")}><Undo2 className="mr-1 h-3.5 w-3.5" />Refund</Button>}
                          <Button size="sm" variant="ghost" onClick={() => toast.info("Receipt (demo)")}>Receipt</Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && <tr><td colSpan={8} className="p-6 text-center text-muted-foreground">No payments.</td></tr>}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </ModuleShell>
  );
}
