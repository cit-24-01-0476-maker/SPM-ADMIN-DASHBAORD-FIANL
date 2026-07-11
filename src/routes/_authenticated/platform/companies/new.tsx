import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { DEFAULT_ENABLED } from "@/lib/modules";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/platform/companies/new")({
  component: NewCompany,
});

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().min(2).max(24).regex(/^[A-Z0-9_-]+$/i, "Letters, numbers, - or _"),
  businessType: z.string().max(120).optional(),
  email: z.string().email().or(z.literal("")).optional(),
  phone: z.string().max(40).optional(),
  address: z.string().max(400).optional(),
  country: z.string().max(80).optional(),
  currency: z.string().max(6).default("LKR"),
  timezone: z.string().max(60).default("Asia/Colombo"),
  plan: z.enum(["starter","professional","enterprise","custom"]).default("starter"),
});

function NewCompany() {
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { firebaseUser, accessProfile } = useAuth();

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;

    if (!firebaseUser?.uid) {
      toast.error("You must be signed in to create a company.");
      return;
    }
    const role = accessProfile?.role ?? "";
    if (role !== "platform_super_admin" && role !== "platform_admin") {
      toast.error("Only platform admins can create companies.");
      return;
    }

    const form = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Invalid input"); return; }
    setBusy(true);
    const actor = firebaseUser.uid; // Firebase UID (text, not uuid)
    const { data, error } = await supabase.from("companies").insert({
      name: parsed.data.name,
      code: parsed.data.code.toUpperCase(),
      business_type: parsed.data.businessType || null,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      address: parsed.data.address || null,
      country: parsed.data.country || null,
      currency: parsed.data.currency,
      timezone: parsed.data.timezone,
      plan: parsed.data.plan,
      status: "pending",
      enabled_modules: DEFAULT_ENABLED,
      created_by: actor,
      updated_by: actor,
    }).select("id").single();

    if (error) {
      setBusy(false);
      return toast.error(error.message);
    }

    // Best-effort audit log; do not block navigation on failure
    await supabase.from("audit_logs").insert({
      actor_user_id: actor,
      actor_name: accessProfile?.displayName ?? firebaseUser.email ?? null,
      actor_role: role,
      company_id: data!.id,
      action: "company.create",
      resource_type: "company",
      resource_id: data!.id,
      description: `Created company ${parsed.data.name}`,
      success: true,
      metadata: { code: parsed.data.code.toUpperCase(), plan: parsed.data.plan },
    });

    setBusy(false);
    toast.success("Company created.");
    navigate({ to: "/platform/companies/$companyId", params: { companyId: data!.id } });
  };

  return (
    <ModuleShell title="Add company" description="Create a new tenant. You can complete onboarding after activation.">
      <Card>
        <CardContent className="p-4 sm:p-6">
          <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2"><Label>Company name</Label><Input name="name" required /></div>
            <div className="space-y-1.5"><Label>Short code</Label><Input name="code" required placeholder="e.g. ALPHA" /></div>
            <div className="space-y-1.5"><Label>Business type</Label><Input name="businessType" placeholder="Mall / Office / Hotel" /></div>
            <div className="space-y-1.5"><Label>Email</Label><Input name="email" type="email" /></div>
            <div className="space-y-1.5"><Label>Phone</Label><Input name="phone" /></div>
            <div className="space-y-1.5 sm:col-span-2"><Label>Address</Label><Textarea name="address" rows={2} /></div>
            <div className="space-y-1.5"><Label>Country</Label><Input name="country" defaultValue="Sri Lanka" /></div>
            <div className="space-y-1.5"><Label>Currency</Label><Input name="currency" defaultValue="LKR" /></div>
            <div className="space-y-1.5"><Label>Timezone</Label><Input name="timezone" defaultValue="Asia/Colombo" /></div>
            <div className="space-y-1.5">
              <Label>Plan</Label>
              <Select name="plan" defaultValue="starter">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="starter">Starter</SelectItem>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="enterprise">Enterprise</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2">
              <Button type="submit" disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create company</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </ModuleShell>
  );
}
