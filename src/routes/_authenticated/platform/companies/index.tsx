import { createFileRoute, Link } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEMO_COMPANIES } from "@/lib/demo";
import type { Company, CompanyStatus } from "@/lib/types";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { PlusCircle, ExternalLink, Search } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/platform/companies/")({
  component: CompaniesList,
});

const statusTone: Record<CompanyStatus, string> = {
  active: "border-success/30 bg-success/10 text-success-foreground",
  pending: "border-warning/30 bg-warning/10 text-warning-foreground",
  suspended: "border-destructive/30 bg-destructive/10 text-destructive-foreground",
  archived: "bg-muted text-muted-foreground",
};

function useCompanies() {
  return useQuery({
    queryKey: ["companies"],
    queryFn: async (): Promise<Company[]> => {
      const { data, error } = await supabase.from("companies").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      const remote = (data ?? []).map((c): Company => ({
        id: c.id, name: c.name, code: c.code,
        businessType: c.business_type, registrationNumber: c.registration_number,
        email: c.email, phone: c.phone, whatsapp: c.whatsapp, address: c.address, country: c.country,
        timezone: c.timezone, currency: c.currency, logoUrl: c.logo_url,
        primaryColor: c.primary_color, secondaryColor: c.secondary_color,
        status: c.status as CompanyStatus, plan: c.plan,
        enabledModules: (c.enabled_modules as never) ?? [],
        ownerUserId: c.owner_user_id, createdAt: c.created_at, updatedAt: c.updated_at,
      }));
      return [...remote, ...DEMO_COMPANIES];
    },
  });
}

function CompaniesList() {
  const { data = [], isLoading } = useCompanies();
  const [q, setQ] = useState("");
  const filtered = data.filter((c) =>
    (c.name + " " + c.code + " " + (c.businessType ?? "")).toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <ModuleShell
      title="Companies"
      description="Every parking operator on the platform. Real records live in Lovable Cloud; demo companies are labelled below."
      actions={
        <Button asChild size="sm"><Link to="/platform/companies/new"><PlusCircle className="mr-1 h-4 w-4" />Add company</Link></Button>
      }
    >
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, code, business type…" className="pl-8" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
        {filtered.map((c) => {
          const isDemo = c.id.startsWith("co-demo-");
          return (
            <Card key={c.id} className="transition-shadow hover:shadow-md">
              <CardContent className="p-4">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-base font-semibold">{c.name}</h3>
                      {isDemo && <Badge variant="outline" className="text-[10px] uppercase">Demo</Badge>}
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{c.code} · {c.businessType ?? "—"}</p>
                  </div>
                  <Badge variant="outline" className={statusTone[c.status]}>{c.status}</Badge>
                </div>
                <p className="line-clamp-2 text-xs text-muted-foreground">{c.address ?? "No address"}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-muted-foreground">Plan: <strong className="text-foreground capitalize">{c.plan}</strong></span>
                  <span className="text-muted-foreground">{c.enabledModules.length} modules</span>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button asChild size="sm" variant="outline" className="flex-1">
                    <Link to="/platform/companies/$companyId" params={{ companyId: c.id }}>Manage</Link>
                  </Button>
                  <Button asChild size="sm" className="flex-1">
                    <Link to="/company/$companyId/dashboard" params={{ companyId: c.id }}>
                      Enter <ExternalLink className="ml-1 h-3 w-3" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </ModuleShell>
  );
}
