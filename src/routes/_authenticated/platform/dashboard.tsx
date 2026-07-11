import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_COMPANIES, DEMO_BRANCHES } from "@/lib/demo";
import {
  Building2, MapPin, Car, CalendarClock, Wallet, ShieldAlert,
  Smartphone, Globe, GaugeCircle, Bell, Activity,
} from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

export const Route = createFileRoute("/_authenticated/platform/dashboard")({
  component: Dashboard,
});

const revenue = Array.from({ length: 12 }, (_, i) => ({
  m: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][i],
  v: 800000 + Math.round(Math.sin(i / 2) * 250000 + i * 30000),
}));

function Dashboard() {
  const activeCompanies = DEMO_COMPANIES.filter((c) => c.status === "active").length;
  const totalBranches = DEMO_BRANCHES.length;
  const totalCapacity = DEMO_BRANCHES.reduce((s, b) => s + b.totalCapacity, 0);
  const occupied = Math.round(totalCapacity * 0.63);

  return (
    <ModuleShell
      title="SPM ECO Central Management Platform"
      description="Manage companies, parking facilities, mobile applications, public website content, users, analytics, and real-time parking operations from one secure platform."
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Companies" value={DEMO_COMPANIES.length} icon={Building2} />
        <StatCard label="Active Companies" value={activeCompanies} icon={Building2} tone="success" />
        <StatCard label="Total Branches" value={totalBranches} icon={MapPin} />
        <StatCard label="Total Parking Slots" value={totalCapacity} icon={Car} />
        <StatCard label="Occupied Slots" value={occupied} hint={`${Math.round((occupied/totalCapacity)*100)}% occupancy`} icon={Car} tone="warning" />
        <StatCard label="Available Slots" value={totalCapacity - occupied} icon={Car} tone="success" />
        <StatCard label="Active Bookings" value={214} icon={CalendarClock} />
        <StatCard label="Vehicles Today" value={"1,483"} icon={Car} />
        <StatCard label="Revenue Today" value="LKR 812,340" icon={Wallet} tone="success" />
        <StatCard label="Active Alerts" value={7} icon={ShieldAlert} tone="destructive" />
        <StatCard label="Mobile App Users" value={"12,904"} icon={Smartphone} />
        <StatCard label="Live Website Visitors" value={38} icon={Globe} />
        <StatCard label="New Inquiries" value={4} icon={Bell} />
        <StatCard label="System Health" value="Healthy" icon={GaugeCircle} tone="success" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Global revenue trend</CardTitle></CardHeader>
          <CardContent>
            <ChartContainer config={{ v: { label: "Revenue (LKR)", color: "var(--color-chart-1)" } }} className="h-64 w-full">
              <AreaChart data={revenue}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="m" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={60} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area dataKey="v" stroke="var(--color-chart-1)" fill="url(#rev)" strokeWidth={2} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Recent activity</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            {[
              { icon: Building2, text: "New company onboarded: Metro Park Solutions", t: "12m ago" },
              { icon: Car, text: "ANPR match rate reached 94% at Alpha Colombo 03", t: "1h ago" },
              { icon: ShieldAlert, text: "Blacklist alert cleared at Metro WTC", t: "2h ago" },
              { icon: Activity, text: "System health check: all services healthy", t: "3h ago" },
            ].map((r, i) => (
              <div key={i} className="flex items-start gap-3">
                <r.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="truncate">{r.text}</p>
                  <p className="text-xs text-muted-foreground">{r.t}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </ModuleShell>
  );
}
