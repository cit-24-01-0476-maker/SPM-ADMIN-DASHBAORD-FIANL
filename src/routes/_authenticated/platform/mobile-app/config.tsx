import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/platform/mobile-app/config")({ component: RemoteConfig });

interface Flag { key: string; label: string; value: boolean }
const initial: Flag[] = [
  { key:"maintenance", label:"Maintenance mode", value: false },
  { key:"force_update", label:"Force update", value: false },
  { key:"registration", label:"Registration enabled", value: true },
  { key:"guest_browse", label:"Guest browsing", value: true },
  { key:"booking", label:"Booking enabled", value: true },
  { key:"payments", label:"Payments enabled", value: true },
  { key:"qr", label:"QR enabled", value: true },
  { key:"anpr", label:"ANPR enabled", value: true },
];

function RemoteConfig() {
  const [flags, setFlags] = useState<Flag[]>(initial);
  return (
    <ModuleShell title="Remote Configuration" description="Feature flags served to the mobile app. Typed API endpoints listed below.">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardHeader><CardTitle className="text-base">Feature flags</CardTitle></CardHeader>
          <CardContent className="grid gap-2">
            {flags.map(f => (
              <label key={f.key} className="flex items-center justify-between rounded-md border p-3">
                <span className="text-sm">{f.label}</span>
                <Switch checked={f.value} onCheckedChange={(v)=>setFlags(fs=>fs.map(x=>x.key===f.key?{...x,value:v}:x))}/>
              </label>
            ))}
            <div className="flex justify-end"><Button onClick={()=>toast.success("Saved (demo)")}>Save</Button></div>
          </CardContent>
        </Card>
        <Card><CardHeader><CardTitle className="text-base">Limits</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Min booking (min)</Label><Input type="number" defaultValue={30}/></div>
            <div className="space-y-1"><Label>Max booking (min)</Label><Input type="number" defaultValue={720}/></div>
            <div className="space-y-1"><Label>Advance days</Label><Input type="number" defaultValue={14}/></div>
            <div className="space-y-1"><Label>Cancellation (min)</Label><Input type="number" defaultValue={15}/></div>
            <div className="space-y-1"><Label>Grace (min)</Label><Input type="number" defaultValue={10}/></div>
            <div className="space-y-1"><Label>Languages</Label><Input defaultValue="en, si"/></div>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2"><CardHeader><CardTitle className="text-base">Mobile API contracts</CardTitle></CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs">{`GET /api/mobile/config
GET /api/mobile/companies
GET /api/mobile/companies/:companyId/config
GET /api/mobile/companies/:companyId/branches
GET /api/mobile/companies/:companyId/availability
GET /api/mobile/companies/:companyId/pricing`}</pre>
          </CardContent>
        </Card>
      </div>
    </ModuleShell>
  );
}
