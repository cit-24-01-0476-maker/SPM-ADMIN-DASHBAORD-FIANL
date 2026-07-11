import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DEMO_COMPANIES, DEMO_BRANCHES } from "@/lib/demo";
import { MODULES } from "@/lib/modules";
import type { Company, ModuleKey } from "@/lib/types";
import { toast } from "sonner";
import { Building2, MapPin, Users, Smartphone, ArrowRight, LogIn } from "lucide-react";

export const Route = createFileRoute("/_authenticated/platform/companies/$companyId")({
  component: CompanyDetail,
});

function CompanyDetail() {
  const { companyId } = useParams({ from: "/_authenticated/platform/companies/$companyId" });
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["company", companyId],
    queryFn: async (): Promise<Company | null> => {
      if (companyId.startsWith("co-demo-")) {
        return DEMO_COMPANIES.find((c) => c.id === companyId) ?? null;
      }
      const { data, error } = await supabase.from("companies").select("*").eq("id", companyId).maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return {
        id: data.id, name: data.name, code: data.code,
        businessType: data.business_type, registrationNumber: data.registration_number,
        email: data.email, phone: data.phone, whatsapp: data.whatsapp,
        address: data.address, country: data.country, timezone: data.timezone,
        currency: data.currency, logoUrl: data.logo_url,
        primaryColor: data.primary_color, secondaryColor: data.secondary_color,
        status: data.status, plan: data.plan,
        enabledModules: (data.enabled_modules as never) ?? [],
        ownerUserId: data.owner_user_id, createdAt: data.created_at, updatedAt: data.updated_at,
      };
    },
  });

  if (isLoading) return <ModuleShell title="Company"><p className="text-sm text-muted-foreground">Loading…</p></ModuleShell>;
  if (!data) return <ModuleShell title="Company not found"><p className="text-sm text-muted-foreground">This company does not exist or you don't have access.</p></ModuleShell>;

  const isDemo = data.id.startsWith("co-demo-");
  const branches = isDemo ? DEMO_BRANCHES.filter((b) => b.companyId === data.id) : [];

  const toggleModule = async (key: ModuleKey, on: boolean) => {
    if (isDemo) { toast.info("Demo company — module state not persisted."); return; }
    const next = on
      ? [...new Set([...data.enabledModules, key])]
      : data.enabledModules.filter((k) => k !== key);
    const { error } = await supabase.from("companies").update({ enabled_modules: next }).eq("id", data.id);
    if (error) return toast.error(error.message);
    toast.success("Modules updated");
    qc.invalidateQueries({ queryKey: ["company", companyId] });
    qc.invalidateQueries({ queryKey: ["companies"] });
  };

  const setStatus = async (status: Company["status"]) => {
    if (isDemo) { toast.info("Demo company — status not persisted."); return; }
    const { error } = await supabase.from("companies").update({ status }).eq("id", data.id);
    if (error) return toast.error(error.message);
    toast.success(`Company ${status}`);
    qc.invalidateQueries({ queryKey: ["company", companyId] });
    qc.invalidateQueries({ queryKey: ["companies"] });
  };

  return (
    <ModuleShell
      title={data.name}
      description={`${data.code} · ${data.businessType ?? "—"} · ${data.country ?? ""}`}
      actions={
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="capitalize">{data.status}</Badge>
          <Badge variant="outline" className="capitalize">{data.plan}</Badge>
          <Button asChild size="sm">
            <Link to="/company/$companyId/dashboard" params={{ companyId: data.id }}>
              <LogIn className="mr-1 h-4 w-4" />Enter dashboard
            </Link>
          </Button>
        </div>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Branches" value={branches.length || "—"} icon={MapPin} />
        <StatCard label="Company users" value={isDemo ? 12 : "—"} icon={Users} />
        <StatCard label="Mobile app users" value={isDemo ? "2,140" : "—"} icon={Smartphone} />
        <StatCard label="Enabled modules" value={data.enabledModules.length} icon={Building2} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Feature control</CardTitle></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {MODULES.map((m) => {
              const on = data.enabledModules.includes(m.key);
              return (
                <div key={m.key} className="flex items-center justify-between gap-2 rounded-md border p-2">
                  <div className="min-w-0">
                    <Label className="truncate text-sm">{m.label}</Label>
                    <p className="truncate text-xs text-muted-foreground">{m.description}</p>
                  </div>
                  <Switch checked={on} onCheckedChange={(v) => toggleModule(m.key, v)} />
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Lifecycle</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => setStatus("active")}>Activate</Button>
              <Button size="sm" variant="outline" onClick={() => setStatus("suspended")}>Suspend</Button>
              <Button size="sm" variant="outline" onClick={() => setStatus("archived")}>Archive</Button>
              <Button size="sm" variant="outline" onClick={() => setStatus("pending")}>Reset to pending</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Branches</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {branches.length === 0 && <p className="text-sm text-muted-foreground">No branches yet.</p>}
              {branches.map((b) => (
                <div key={b.id} className="flex items-center justify-between rounded-md border p-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{b.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{b.code} · cap {b.totalCapacity}</p>
                  </div>
                  <Badge variant={b.enabled ? "default" : "outline"}>{b.enabled ? "on" : "off"}</Badge>
                </div>
              ))}
              <Button asChild size="sm" variant="outline" className="w-full">
                <Link to="/company/$companyId/branches" params={{ companyId: data.id }}>
                  Manage branches <ArrowRight className="ml-1 h-3 w-3" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </ModuleShell>
  );
}
