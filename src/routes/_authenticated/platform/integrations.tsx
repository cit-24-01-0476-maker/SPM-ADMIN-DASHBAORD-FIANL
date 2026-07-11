import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plug, ShieldCheck, HelpCircle } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/platform/integrations")({ component: Integrations });

const rows = [
  { key: "payment", name: "Payment Gateway", status: "connected", note: "PayHere · sandbox" },
  { key: "sms", name: "SMS Provider", status: "not_configured", note: "Add SMS_API_KEY to enable" },
  { key: "email", name: "Transactional Email", status: "not_configured", note: "Resend / SES / Postmark" },
  { key: "push", name: "Push (FCM/APNs)", status: "connected", note: "FCM · production" },
  { key: "anpr", name: "ANPR Provider", status: "connected", note: "In-house model" },
  { key: "maps", name: "Maps", status: "not_configured", note: "For live parking map view" },
];
const tone: Record<string,string> = {
  connected:"border-success/30 bg-success/10",
  not_configured:"bg-muted",
};

function Integrations() {
  return (
    <ModuleShell title="Integrations" description="Third-party services this platform depends on. Secrets are stored server-side and never rendered.">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map(r => (
          <Card key={r.key}><CardContent className="p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Plug className="h-4 w-4 text-primary"/>
                <h3 className="font-medium">{r.name}</h3>
              </div>
              <Badge variant="outline" className={tone[r.status]}>{r.status.replace("_"," ")}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">{r.note}</p>
            <div className="flex gap-2">
              {r.status==="connected" ? (
                <><Button size="sm" variant="outline" onClick={()=>toast.info("Testing…")}><ShieldCheck className="mr-1 h-3.5 w-3.5"/>Test</Button>
                <Button size="sm" variant="ghost" onClick={()=>toast.info("Docs (demo)")}><HelpCircle className="mr-1 h-3.5 w-3.5"/>Docs</Button></>
              ) : (
                <Button size="sm" onClick={()=>toast.info("Connect flow (demo)")}>Connect</Button>
              )}
            </div>
          </CardContent></Card>
        ))}
      </div>
    </ModuleShell>
  );
}
