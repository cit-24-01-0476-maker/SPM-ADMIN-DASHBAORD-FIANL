import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Save, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { MODULES, DEFAULT_ENABLED } from "@/lib/modules";
import type { ModuleKey } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/platform/companies/onboarding")({ component: Wizard });

const STEPS = [
  "Company Information","Branding","Branches","Floors & Zones","Parking Slots",
  "Pricing Rules","Operators & Roles","Mobile App","ANPR & Gates","Review",
] as const;

function Wizard() {
  const [step, setStep] = useState(0);
  const [enabled, setEnabled] = useState<Set<ModuleKey>>(new Set(DEFAULT_ENABLED));
  const [primary, setPrimary] = useState("#0EA5A4");
  const [secondary, setSecondary] = useState("#0369A1");

  const toggle = (m: ModuleKey) => setEnabled(s => { const n = new Set(s); n.has(m)?n.delete(m):n.add(m); return n; });
  const next = () => setStep(s => Math.min(STEPS.length-1, s+1));
  const prev = () => setStep(s => Math.max(0, s-1));

  return (
    <ModuleShell title="Company Onboarding Wizard" description="Step-by-step onboarding for a new tenant. Save as draft any time.">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {STEPS.map((label, i) => (
          <Badge key={label} variant="outline" className={i===step?"border-primary bg-primary/10":i<step?"border-success/30 bg-success/10":""}>
            {i<step && <CheckCircle2 className="mr-1 h-3 w-3 text-success"/>}
            {i+1}. {label}
          </Badge>
        ))}
      </div>
      <Card><CardHeader><CardTitle className="text-base">{STEPS[step]}</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {step===0 && (<>
            <div className="space-y-1"><Label>Company name</Label><Input placeholder="e.g. Alpha City Parking"/></div>
            <div className="space-y-1"><Label>Short code</Label><Input placeholder="ALPHA"/></div>
            <div className="space-y-1"><Label>Business type</Label><Input placeholder="Mall / Office / Hotel"/></div>
            <div className="space-y-1"><Label>Registration #</Label><Input/></div>
            <div className="space-y-1"><Label>Email</Label><Input type="email"/></div>
            <div className="space-y-1"><Label>Phone</Label><Input/></div>
            <div className="space-y-1 sm:col-span-2"><Label>Address</Label><Textarea rows={2}/></div>
            <div className="space-y-1"><Label>Country</Label><Input defaultValue="Sri Lanka"/></div>
            <div className="space-y-1"><Label>Currency</Label><Input defaultValue="LKR"/></div>
          </>)}
          {step===1 && (<>
            <div className="space-y-1"><Label>Primary color</Label><div className="flex gap-2"><Input type="color" value={primary} onChange={(e)=>setPrimary(e.target.value)} className="h-9 w-14 p-1"/><Input value={primary} onChange={(e)=>setPrimary(e.target.value)}/></div></div>
            <div className="space-y-1"><Label>Secondary color</Label><div className="flex gap-2"><Input type="color" value={secondary} onChange={(e)=>setSecondary(e.target.value)} className="h-9 w-14 p-1"/><Input value={secondary} onChange={(e)=>setSecondary(e.target.value)}/></div></div>
            <div className="space-y-1 sm:col-span-2"><Label>Logo URL</Label><Input placeholder="https://…"/></div>
            <div className="sm:col-span-2 rounded-md border p-3" style={{ background: primary+"22" }}>
              <p className="text-sm font-medium" style={{ color: primary }}>Live preview</p>
              <p className="text-xs" style={{ color: secondary }}>Brand colors applied to app widgets.</p>
            </div>
          </>)}
          {step===2 && (<>
            <div className="sm:col-span-2 space-y-2">
              {[1,2,3].map(i => (
                <div key={i} className="grid grid-cols-4 gap-2">
                  <Input placeholder={`Branch ${i} name`}/><Input placeholder="Code"/><Input placeholder="Address" className="col-span-2"/>
                </div>
              ))}
              <Button variant="outline" size="sm">+ Add branch</Button>
            </div>
          </>)}
          {step===3 && (<div className="sm:col-span-2 grid grid-cols-3 gap-2">
            <Input placeholder="Floor (e.g. L1)"/><Input placeholder="Zone (e.g. A)"/><Input placeholder="Slot count"/>
            <Button variant="outline" size="sm" className="col-span-3">+ Add zone</Button>
          </div>)}
          {step===4 && (<div className="sm:col-span-2 text-sm text-muted-foreground">Slots are generated from floors & zones. You can rename, disable, or mark maintenance per slot after activation from Live Parking.</div>)}
          {step===5 && (<>
            <div className="space-y-1"><Label>Standard (LKR/hr)</Label><Input type="number" defaultValue={80}/></div>
            <div className="space-y-1"><Label>Peak</Label><Input type="number" defaultValue={120}/></div>
            <div className="space-y-1"><Label>Off-peak</Label><Input type="number" defaultValue={60}/></div>
            <div className="space-y-1"><Label>Retail free (min)</Label><Input type="number" defaultValue={120}/></div>
          </>)}
          {step===6 && (<>
            <div className="space-y-1"><Label>Company owner email</Label><Input type="email" placeholder="owner@example.com"/></div>
            <div className="space-y-1"><Label>First operator email</Label><Input type="email"/></div>
            <p className="sm:col-span-2 text-xs text-muted-foreground">Invitations send after activation. Roles can be adjusted from Company &gt; Operators.</p>
          </>)}
          {step===7 && (<div className="sm:col-span-2 grid gap-2 sm:grid-cols-2">
            {MODULES.filter(m=>m.category==="platform"||m.category==="commerce").map(m => (
              <label key={m.key} className="flex items-center justify-between rounded-md border p-3">
                <div><div className="text-sm font-medium">{m.label}</div><div className="text-xs text-muted-foreground">{m.description}</div></div>
                <Switch checked={enabled.has(m.key)} onCheckedChange={()=>toggle(m.key)}/>
              </label>
            ))}
          </div>)}
          {step===8 && (<div className="sm:col-span-2 grid gap-2 sm:grid-cols-2">
            <div className="space-y-1"><Label>ANPR provider</Label><Input placeholder="e.g. In-house / OpenALPR"/></div>
            <div className="space-y-1"><Label>Gate controller model</Label><Input/></div>
            <div className="space-y-1 sm:col-span-2"><Label>Camera streams (comma-separated)</Label><Textarea rows={2}/></div>
          </div>)}
          {step===9 && (
            <div className="sm:col-span-2 space-y-2 text-sm">
              <p className="font-medium">Review and activate</p>
              <p className="text-muted-foreground">Confirm details, then activate the tenant. Modules enabled: {enabled.size}.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={prev} disabled={step===0}><ChevronLeft className="mr-1 h-4 w-4"/>Previous</Button>
        <Button variant="ghost" onClick={()=>toast.success("Draft saved (demo)")}><Save className="mr-1 h-4 w-4"/>Save draft</Button>
        <span className="ml-auto text-xs text-muted-foreground">Step {step+1} of {STEPS.length}</span>
        {step < STEPS.length-1 ? (
          <Button onClick={next}>Next<ChevronRight className="ml-1 h-4 w-4"/></Button>
        ) : (
          <Button onClick={()=>toast.success("Company activated (demo)")}>Activate</Button>
        )}
      </div>
    </ModuleShell>
  );
}
