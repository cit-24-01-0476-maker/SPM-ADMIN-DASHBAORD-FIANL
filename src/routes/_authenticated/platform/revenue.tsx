import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/StatCard";
import { Wallet, TrendingUp, CreditCard, Undo2 } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

export const Route = createFileRoute("/_authenticated/platform/revenue")({ component: Revenue });

const trend = Array.from({ length: 30 }, (_, i) => ({
  d: i+1, v: 40000 + Math.round(Math.sin(i/3)*15000 + i*800),
}));

function Revenue() {
  return (
    <ModuleShell title="Revenue" description="Consolidated revenue across every tenant, payment method and channel.">
      <div className="grid gap-3 sm:grid-cols-4">
        <StatCard label="Today" value="LKR 812,340" icon={Wallet} tone="success"/>
        <StatCard label="This month" value="LKR 24.6M" icon={TrendingUp} tone="success"/>
        <StatCard label="Card share" value="61%" icon={CreditCard}/>
        <StatCard label="Refunds (30d)" value="LKR 42,900" icon={Undo2} tone="warning"/>
      </div>
      <Card><CardHeader><CardTitle className="text-base">30-day revenue</CardTitle></CardHeader><CardContent>
        <ChartContainer config={{ v: { label: "Revenue", color: "var(--color-chart-1)" }}} className="h-72 w-full">
          <AreaChart data={trend}>
            <defs><linearGradient id="rev2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.4}/><stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0}/></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2}/><XAxis dataKey="d" tickLine={false} axisLine={false}/><YAxis tickLine={false} axisLine={false} width={60} tickFormatter={(v)=>`${(v/1000).toFixed(0)}k`}/><ChartTooltip content={<ChartTooltipContent/>}/><Area dataKey="v" stroke="var(--color-chart-1)" fill="url(#rev2)" strokeWidth={2}/>
          </AreaChart>
        </ChartContainer>
      </CardContent></Card>
    </ModuleShell>
  );
}
