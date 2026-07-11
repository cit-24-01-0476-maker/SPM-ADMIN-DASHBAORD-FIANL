import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/StatCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Smartphone, Users, Bell, Wrench } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/platform/mobile-app")({ component: MobileApp });

function MobileApp() {
  const [cfg, setCfg] = useState({
    appName: "SPM ECO Parking",
    minVersion: "1.4.0",
    latestVersion: "1.6.2",
    forceUpdate: false,
    maintenance: false,
    guestBrowsing: true,
    registration: true,
    bookingEnabled: true,
    paymentsEnabled: true,
    qrEnabled: true,
    anprEnabled: true,
    defaultLanguage: "en",
    supportEmail: "support@spmeco.example",
    termsUrl: "https://spmeco.example/terms",
    privacyUrl: "https://spmeco.example/privacy",
    minBookingMin: 30,
    maxBookingMin: 720,
    advanceBookingDays: 14,
    cancellationMin: 15,
    gracePeriodMin: 10,
  });

  const save = () => toast.success("App configuration saved (demo)");

  return (
    <ModuleShell title="Mobile Application Control Center" description="Manage the customer mobile app configuration, versions, content and users. The app itself is built separately.">
      <div className="grid gap-3 sm:grid-cols-4">
        <StatCard label="App users" value="12,904" icon={Users} />
        <StatCard label="Active sessions (24h)" value="4,318" icon={Smartphone} />
        <StatCard label="Notifications (7d)" value="21" icon={Bell} />
        <StatCard label="Latest version" value={cfg.latestVersion} icon={Wrench} />
      </div>

      <Tabs defaultValue="general">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="versions">Versions</TabsTrigger>
          <TabsTrigger value="features">Feature flags</TabsTrigger>
          <TabsTrigger value="rules">Booking rules</TabsTrigger>
          <TabsTrigger value="links">Support & legal</TabsTrigger>
        </TabsList>
        <TabsContent value="general">
          <Card><CardHeader><CardTitle className="text-base">General</CardTitle></CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1"><Label>App name</Label><Input value={cfg.appName} onChange={(e) => setCfg({...cfg,appName:e.target.value})}/></div>
              <div className="space-y-1"><Label>Default language</Label>
                <select className="h-9 w-full rounded-md border bg-background px-2 text-sm" value={cfg.defaultLanguage} onChange={(e)=>setCfg({...cfg,defaultLanguage:e.target.value})}>
                  <option value="en">English</option><option value="si">සිංහල</option>
                </select>
              </div>
              <label className="flex items-center justify-between rounded-md border p-3 sm:col-span-2">
                <div><div className="font-medium text-sm">Maintenance mode</div><div className="text-xs text-muted-foreground">Show maintenance screen in the app.</div></div>
                <Switch checked={cfg.maintenance} onCheckedChange={(v)=>setCfg({...cfg,maintenance:v})}/>
              </label>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="versions">
          <Card><CardHeader><CardTitle className="text-base">Version control</CardTitle></CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1"><Label>Minimum supported version</Label><Input value={cfg.minVersion} onChange={(e)=>setCfg({...cfg,minVersion:e.target.value})}/></div>
              <div className="space-y-1"><Label>Latest version</Label><Input value={cfg.latestVersion} onChange={(e)=>setCfg({...cfg,latestVersion:e.target.value})}/></div>
              <label className="flex items-center justify-between rounded-md border p-3 sm:col-span-2">
                <div><div className="font-medium text-sm">Force update</div><div className="text-xs text-muted-foreground">Users below the minimum version must upgrade.</div></div>
                <Switch checked={cfg.forceUpdate} onCheckedChange={(v)=>setCfg({...cfg,forceUpdate:v})}/>
              </label>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="features">
          <Card><CardHeader><CardTitle className="text-base">Feature flags</CardTitle></CardHeader>
            <CardContent className="grid gap-2 sm:grid-cols-2">
              {([
                ["guestBrowsing","Guest browsing"],["registration","Registration"],["bookingEnabled","Booking"],
                ["paymentsEnabled","Payments"],["qrEnabled","QR tickets"],["anprEnabled","ANPR"],
              ] as const).map(([k,label])=>(
                <label key={k} className="flex items-center justify-between rounded-md border p-3">
                  <span className="text-sm">{label}</span>
                  <Switch checked={cfg[k] as boolean} onCheckedChange={(v)=>setCfg({...cfg,[k]:v})}/>
                </label>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="rules">
          <Card><CardHeader><CardTitle className="text-base">Booking rules</CardTitle></CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1"><Label>Min booking (min)</Label><Input type="number" value={cfg.minBookingMin} onChange={(e)=>setCfg({...cfg,minBookingMin:Number(e.target.value)})}/></div>
              <div className="space-y-1"><Label>Max booking (min)</Label><Input type="number" value={cfg.maxBookingMin} onChange={(e)=>setCfg({...cfg,maxBookingMin:Number(e.target.value)})}/></div>
              <div className="space-y-1"><Label>Advance booking (days)</Label><Input type="number" value={cfg.advanceBookingDays} onChange={(e)=>setCfg({...cfg,advanceBookingDays:Number(e.target.value)})}/></div>
              <div className="space-y-1"><Label>Cancellation window (min)</Label><Input type="number" value={cfg.cancellationMin} onChange={(e)=>setCfg({...cfg,cancellationMin:Number(e.target.value)})}/></div>
              <div className="space-y-1"><Label>Grace period (min)</Label><Input type="number" value={cfg.gracePeriodMin} onChange={(e)=>setCfg({...cfg,gracePeriodMin:Number(e.target.value)})}/></div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="links">
          <Card><CardHeader><CardTitle className="text-base">Support & legal</CardTitle></CardHeader>
            <CardContent className="grid gap-3">
              <div className="space-y-1"><Label>Support email</Label><Input value={cfg.supportEmail} onChange={(e)=>setCfg({...cfg,supportEmail:e.target.value})}/></div>
              <div className="space-y-1"><Label>Terms URL</Label><Input value={cfg.termsUrl} onChange={(e)=>setCfg({...cfg,termsUrl:e.target.value})}/></div>
              <div className="space-y-1"><Label>Privacy URL</Label><Input value={cfg.privacyUrl} onChange={(e)=>setCfg({...cfg,privacyUrl:e.target.value})}/></div>
              <div className="space-y-1"><Label>Global announcement</Label><Textarea rows={3} placeholder="Displayed in the app on launch."/></div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end"><Button onClick={save}>Save configuration</Button></div>
    </ModuleShell>
  );
}
