import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { AppRole } from "./types";

export interface Membership {
  role: AppRole;
  companyId: string | null;
  branchId: string | null;
}

export interface SessionState {
  loading: boolean;
  session: Session | null;
  user: User | null;
  roles: Membership[];
}

export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({
    loading: true,
    session: null,
    user: null,
    roles: [],
  });

  useEffect(() => {
    let cancelled = false;

    const loadRoles = async (userId: string | undefined) => {
      if (!userId) return [];
      const { data } = await supabase
        .from("user_roles")
        .select("role, company_id, branch_id")
        .eq("user_id", userId);
      return (data ?? []).map((r) => ({
        role: r.role as AppRole,
        companyId: r.company_id,
        branchId: r.branch_id,
      }));
    };

    const hydrate = async (session: Session | null) => {
      const roles = await loadRoles(session?.user?.id);
      if (cancelled) return;
      setState({
        loading: false,
        session,
        user: session?.user ?? null,
        roles,
      });
    };

    supabase.auth.getSession().then(({ data }) => hydrate(data.session));

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      hydrate(session);
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  return state;
}

export function hasPlatformAccess(roles: Membership[]): boolean {
  return roles.some((r) =>
    ["platform_super_admin", "platform_admin", "platform_support", "platform_analytics_viewer"].includes(r.role),
  );
}

export function isPlatformSuperAdmin(roles: Membership[]): boolean {
  return roles.some((r) => r.role === "platform_super_admin");
}

export function accessibleCompanyIds(roles: Membership[]): string[] {
  const set = new Set<string>();
  for (const r of roles) if (r.companyId) set.add(r.companyId);
  return [...set];
}
