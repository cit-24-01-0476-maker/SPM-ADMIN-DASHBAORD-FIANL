import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { demoNotifications } from "@/lib/demo-extra";
import { Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/platform/mobile-app/notifications")({ component: Notifications });

function Notifications() {
  const [rows] = useState(() => demoNotifications());
  const [audience, setAudience] = useState("all");
  const [confirm, setConfirm] = useState(false);
  const send = () => {
    if (!confirm) { setConfirm(true); return; }
    toast.success("Notification queued for delivery (demo)");
    setConfirm(false);
  };
  return (
    <ModuleShell title="Push Notifications" description="Compose targeted push notifications. Sends require confirmation and are logged in history.">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card><CardHeader><CardTitle className="text-base">Compose</CardTitle></CardHeader>
          <CardContent className="grid gap-3">
            <div className="space-y-1"><Label>Title</Label><Input placeholder="e.g. Booking reminder"/></div>
            <div className="space-y-1"><Label>Message</Label><Textarea rows={4} placeholder="Notification body…"/></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1"><Label>Audience</Label>
                <select className="h-9 w-full rounded-md border bg-background px-2 text-sm" value={audience} onChange={(e)=>setAudience(e.target.value)}>
                  <option value="all">All users</option><option value="company">Specific company</option>
                  <option value="branch">Specific branch</option><option value="user">Specific user</option>
                  <option value="lang">By language</option><option value="platform">By device platform</option>
                </select>
              </div>
              <div className="space-y-1"><Label>Type</Label>
                <select className="h-9 w-full rounded-md border bg-background px-2 text-sm">
                  <option>Promotion</option><option>Booking reminder</option><option>Overstay warning</option>
                  <option>Emergency alert</option><option>Maintenance notice</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              {confirm && <Button variant="ghost" onClick={()=>setConfirm(false)}>Cancel</Button>}
              <Button onClick={send} variant={confirm?"destructive":"default"}>
                <Send className="mr-1 h-4 w-4"/>{confirm?"Confirm send":"Send"}
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card><CardHeader><CardTitle className="text-base">Recent</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {rows.map(n => (
              <div key={n.id} className="rounded-md border p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{n.title}</p>
                  <Badge variant="outline" className="text-[10px]">{n.audience}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{n.body}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">Delivered {n.delivered.toLocaleString()} · Opened {n.opened.toLocaleString()} · {new Date(n.sentAt).toLocaleString()}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </ModuleShell>
  );
}
