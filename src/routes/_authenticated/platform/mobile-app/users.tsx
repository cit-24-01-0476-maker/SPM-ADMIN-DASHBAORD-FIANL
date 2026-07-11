import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { demoAppUsers, type DemoAppUser } from "@/lib/demo-extra";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/platform/mobile-app/users")({ component: AppUsers });

const tone: Record<DemoAppUser["status"], string> = {
  active: "border-success/30 bg-success/10",
  disabled: "bg-muted",
  blocked: "border-destructive/30 bg-destructive/10",
};

function AppUsers() {
  const [rows, setRows] = useState(() => demoAppUsers());
  const [q, setQ] = useState("");
  const filtered = useMemo(() => rows.filter(u => !q || (u.name+" "+u.email+" "+u.phone).toLowerCase().includes(q.toLowerCase())), [rows,q]);

  const toggle = (id: string) => {
    setRows(rs => rs.map(u => u.id===id?{...u,status:u.status==="disabled"?"active":"disabled"}:u));
    toast.success("Status updated");
  };

  return (
    <ModuleShell title="Mobile App Users" description="Customers of the mobile application. Never expose passwords or full payment-card details.">
      <div className="flex items-center gap-2">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/>
          <Input className="pl-8" placeholder="Search name, email, phone…" value={q} onChange={(e)=>setQ(e.target.value)}/>
        </div>
      </div>
      <Card><CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr><th className="p-3">User</th><th className="p-3">Contact</th><th className="p-3">Vehicles</th><th className="p-3">Bookings</th><th className="p-3">Language</th><th className="p-3">Status</th><th className="p-3">Last active</th><th className="p-3 text-right">Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id} className="border-t">
                  <td className="p-3 font-medium">{u.name}</td>
                  <td className="p-3 text-xs"><div>{u.email}</div><div className="text-muted-foreground">{u.phone}</div></td>
                  <td className="p-3 tabular-nums">{u.vehicles}</td>
                  <td className="p-3 tabular-nums">{u.bookings}</td>
                  <td className="p-3 uppercase text-xs">{u.language}</td>
                  <td className="p-3"><Badge variant="outline" className={tone[u.status]}>{u.status}</Badge></td>
                  <td className="p-3 text-xs text-muted-foreground">{new Date(u.lastActive).toLocaleString()}</td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => toggle(u.id)}>{u.status==="disabled"?"Enable":"Disable"}</Button>
                      <Button size="sm" variant="ghost" onClick={()=>toast.info("Notification sent (demo)")}>Notify</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent></Card>
    </ModuleShell>
  );
}
