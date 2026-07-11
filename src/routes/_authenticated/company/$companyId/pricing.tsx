import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/company/$companyId/pricing")({
  component: Pricing,
});

interface Rates {
  standard: number; peak: number; offPeak: number; weekend: number; holiday: number;
  overtime: number; retailOverstay: number; retailFreeMin: number; staff: number; delivery: number;
  gracePeriodMin: number; maxDaily: number;
}
const DEFAULT: Rates = {
  standard: 80, peak: 120, offPeak: 60, weekend: 100, holiday: 150,
  overtime: 200, retailOverstay: 5, retailFreeMin: 120, staff: 0, delivery: 30,
  gracePeriodMin: 10, maxDaily: 1500,
};

function Pricing() {
  const [rates, setRates] = useState<Rates>(DEFAULT);
  const [durationMin, setDurationMin] = useState(90);
  const [kind, setKind] = useState<"standard"|"peak"|"offPeak"|"weekend"|"holiday">("standard");

  const preview = useMemo(() => {
    const billable = Math.max(0, durationMin - rates.gracePeriodMin);
    const hours = billable / 60;
    const base = rates[kind];
    const raw = Math.round(base * hours);
    return { billable, hours: hours.toFixed(2), base, raw, capped: Math.min(raw, rates.maxDaily) };
  }, [rates, durationMin, kind]);

  const num = (k: keyof Rates) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setRates((r) => ({ ...r, [k]: Number(e.target.value) || 0 }));

  return (
    <ModuleShell title="Dynamic Pricing" description="Rate configuration and preview. Changes are stored server-side once the pricing API is connected.">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Rates (LKR / hour)</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            {([
              ["standard","Standard"],["peak","Peak"],["offPeak","Off-peak"],["weekend","Weekend"],
              ["holiday","Holiday"],["overtime","Overtime"],["staff","Staff"],["delivery","Delivery"],
            ] as const).map(([k, label]) => (
              <div key={k} className="space-y-1"><Label>{label}</Label><Input type="number" value={rates[k]} onChange={num(k)} /></div>
            ))}
            <div className="space-y-1"><Label>Retail free minutes</Label><Input type="number" value={rates.retailFreeMin} onChange={num("retailFreeMin")} /></div>
            <div className="space-y-1"><Label>Retail overstay / min</Label><Input type="number" value={rates.retailOverstay} onChange={num("retailOverstay")} /></div>
            <div className="space-y-1"><Label>Grace period (min)</Label><Input type="number" value={rates.gracePeriodMin} onChange={num("gracePeriodMin")} /></div>
            <div className="space-y-1"><Label>Max daily (LKR)</Label><Input type="number" value={rates.maxDaily} onChange={num("maxDaily")} /></div>
            <div className="col-span-2 flex justify-end gap-2">
              <Button variant="outline" onClick={() => { setRates(DEFAULT); toast.info("Reset to defaults"); }}>Reset</Button>
              <Button onClick={() => toast.success("Saved (demo)")}>Save</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Preview calculator</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Duration (min)</Label><Input type="number" value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value)||0)} /></div>
              <div className="space-y-1"><Label>Rate type</Label>
                <select className="h-9 w-full rounded-md border bg-background px-2 text-sm" value={kind} onChange={(e) => setKind(e.target.value as "standard"|"peak"|"offPeak"|"weekend"|"holiday")}>
                  <option value="standard">Standard</option><option value="peak">Peak</option><option value="offPeak">Off-peak</option>
                  <option value="weekend">Weekend</option><option value="holiday">Holiday</option>
                </select>
              </div>
            </div>
            <div className="rounded-md border p-3 text-sm space-y-1">
              <div className="flex justify-between"><span className="text-muted-foreground">Billable time</span><span className="tabular-nums">{preview.billable} min ({preview.hours} h)</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Rate</span><span className="tabular-nums">LKR {preview.base}/h</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Raw charge</span><span className="tabular-nums">LKR {preview.raw}</span></div>
              <div className="flex justify-between font-semibold"><span>Total (capped)</span><span className="tabular-nums">LKR {preview.capped}</span></div>
            </div>
          </CardContent>
        </Card>
      </div>
    </ModuleShell>
  );
}
