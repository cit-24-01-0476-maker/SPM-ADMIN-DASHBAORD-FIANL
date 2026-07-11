import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/StatCard";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart } from "recharts";
import { Wallet, Car, CalendarClock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/company/$companyId/reports")({ component: Reports });

const weekly = Array.from({ length: 7 }, (_, i) => ({
  d: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i],
  revenue: 45000 + Math.round(Math.random()*30000),
  bookings: 40 + Math.round(Math.random()*30),
}));

function Reports() {
  return (
    <ModuleShell title="Reports" description="Company operational and financial performance." actions={
      <Button size="sm" variant="outline" onClick={() => toast.info("Export queued (demo)")}><Download className="mr-1 h-4 w-4"/>Export</Button>
    }>
      <div className="grid gap-3 sm:grid-cols-4">
        <StatCard label="Revenue (7d)" value="LKR 428,900" icon={Wallet} tone="success" />
        <StatCard label="Bookings (7d)" value={312} icon={CalendarClock} />
        <StatCard label="Unique vehicles" value={214} icon={Car} />
        <StatCard label="Active customers" value={187} icon={Users} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Weekly revenue</CardTitle></CardHeader>
          <CardContent>
            <ChartContainer config={{ revenue: { label: "Revenue", color: "var(--color-chart-1)" } }} className="h-64 w-full">
              <BarChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2}/>
                <XAxis dataKey="d" tickLine={false} axisLine={false}/>
                <YAxis tickLine={false} axisLine={false} width={60} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`}/>
                <ChartTooltip content={<ChartTooltipContent/>}/>
                <Bar dataKey="revenue" fill="var(--color-chart-1)" radius={[4,4,0,0]}/>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Weekly bookings</CardTitle></CardHeader>
          <CardContent>
            <ChartContainer config={{ bookings: { label: "Bookings", color: "var(--color-chart-2)" } }} className="h-64 w-full">
              <LineChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2}/>
                <XAxis dataKey="d" tickLine={false} axisLine={false}/>
                <YAxis tickLine={false} axisLine={false} width={40}/>
                <ChartTooltip content={<ChartTooltipContent/>}/>
                <Line dataKey="bookings" stroke="var(--color-chart-2)" strokeWidth={2} dot={{r:3}}/>
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </ModuleShell>
  );
}
