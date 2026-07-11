import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/StatCard";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart, ResponsiveContainer } from "recharts";
import { Building2, Wallet, Car, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { DEMO_COMPANIES } from "@/lib/demo";

export const Route = createFileRoute("/_authenticated/platform/reports")({ component: Reports });

const monthly = Array.from({ length: 12 }, (_, i) => ({
  m: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][i],
  revenue: 800000 + Math.round(Math.sin(i/2)*250000 + i*30000),
  bookings: 1200 + Math.round(Math.cos(i/2)*300 + i*40),
}));
const perCompany = DEMO_COMPANIES.map((c, i) => ({ c: c.code, revenue: 500000 + i*350000 + Math.round(Math.random()*200000) }));

function Reports() {
  return (
    <ModuleShell title="Global Reports" description="Platform-wide performance across every tenant." actions={
      <Button size="sm" variant="outline" onClick={()=>toast.info("Export queued (demo)")}><Download className="mr-1 h-4 w-4"/>Export</Button>
    }>
      <div className="grid gap-3 sm:grid-cols-4">
        <StatCard label="Revenue (YTD)" value="LKR 12.4M" icon={Wallet} tone="success"/>
        <StatCard label="Bookings (YTD)" value="18,204" icon={Car}/>
        <StatCard label="Active companies" value={DEMO_COMPANIES.filter(c=>c.status==="active").length} icon={Building2}/>
        <StatCard label="Alerts (30d)" value={42} icon={ShieldAlert} tone="warning"/>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardHeader><CardTitle className="text-base">Monthly revenue</CardTitle></CardHeader><CardContent>
          <ChartContainer config={{ revenue: { label: "Revenue", color: "var(--color-chart-1)" }}} className="h-64 w-full">
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2}/><XAxis dataKey="m" tickLine={false} axisLine={false}/><YAxis tickLine={false} axisLine={false} width={60} tickFormatter={(v)=>`${(v/1000).toFixed(0)}k`}/><ChartTooltip content={<ChartTooltipContent/>}/><Bar dataKey="revenue" fill="var(--color-chart-1)" radius={[4,4,0,0]}/>
            </BarChart>
          </ChartContainer>
        </CardContent></Card>
        <Card><CardHeader><CardTitle className="text-base">Monthly bookings</CardTitle></CardHeader><CardContent>
          <ChartContainer config={{ bookings: { label: "Bookings", color: "var(--color-chart-2)" }}} className="h-64 w-full">
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2}/><XAxis dataKey="m" tickLine={false} axisLine={false}/><YAxis tickLine={false} axisLine={false} width={40}/><ChartTooltip content={<ChartTooltipContent/>}/><Line dataKey="bookings" stroke="var(--color-chart-2)" strokeWidth={2} dot={{r:3}}/>
            </LineChart>
          </ChartContainer>
        </CardContent></Card>
        <Card className="lg:col-span-2"><CardHeader><CardTitle className="text-base">Revenue by company</CardTitle></CardHeader><CardContent>
          <ChartContainer config={{ revenue: { label: "Revenue", color: "var(--color-chart-3)" }}} className="h-64 w-full">
            <BarChart data={perCompany}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2}/><XAxis dataKey="c" tickLine={false} axisLine={false}/><YAxis tickLine={false} axisLine={false} width={60} tickFormatter={(v)=>`${(v/1000).toFixed(0)}k`}/><ChartTooltip content={<ChartTooltipContent/>}/><Bar dataKey="revenue" fill="var(--color-chart-3)" radius={[4,4,0,0]}/>
            </BarChart>
          </ChartContainer>
        </CardContent></Card>
      </div>
    </ModuleShell>
  );
}
