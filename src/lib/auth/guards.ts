import type { AccessProfile } from "./types";
import { PLATFORM_ROLES, COMPANY_ROLES, MOBILE_CONTROL_ROLES } from "./types";

export type GuardResult = { ok: true } | { ok: false; error: string };

export function guardPlatform(p: AccessProfile | null, providerId: string | null): GuardResult {
  if (!p) return { ok: false, error: "PROFILE_NOT_FOUND" };
  if (p.status === "pending") return { ok: false, error: "PROFILE_PENDING" };
  if (p.status === "suspended") return { ok: false, error: "PROFILE_SUSPENDED" };
  if (p.status === "disabled") return { ok: false, error: "PROFILE_DISABLED" };
  if (p.accountType !== "platform") return { ok: false, error: "WRONG_ACCOUNT_TYPE" };
  if (!(PLATFORM_ROLES as readonly string[]).includes(p.role)) return { ok: false, error: "INVALID_ROLE" };
  if (providerId && providerId !== "password") return { ok: false, error: "PROVIDER_MISMATCH" };
  return { ok: true };
}

export function guardMobileControl(p: AccessProfile | null, providerId: string | null): GuardResult {
  if (!p) return { ok: false, error: "PROFILE_NOT_FOUND" };
  if (p.status === "pending") return { ok: false, error: "PROFILE_PENDING" };
  if (p.status === "suspended") return { ok: false, error: "PROFILE_SUSPENDED" };
  if (p.status === "disabled") return { ok: false, error: "PROFILE_DISABLED" };
  if (!(MOBILE_CONTROL_ROLES as readonly string[]).includes(p.role)) return { ok: false, error: "INVALID_ROLE" };
  if (providerId && providerId !== "password") return { ok: false, error: "PROVIDER_MISMATCH" };
  return { ok: true };
}

export function guardCompany(p: AccessProfile | null, providerId: string | null): GuardResult {
  if (!p) return { ok: false, error: "PROFILE_NOT_FOUND" };
  if (p.status === "pending") return { ok: false, error: "PROFILE_PENDING" };
  if (p.status === "suspended") return { ok: false, error: "PROFILE_SUSPENDED" };
  if (p.status === "disabled") return { ok: false, error: "PROFILE_DISABLED" };
  if (p.accountType !== "company") return { ok: false, error: "WRONG_ACCOUNT_TYPE" };
  if (!(COMPANY_ROLES as readonly string[]).includes(p.role)) return { ok: false, error: "INVALID_ROLE" };
  if (!p.companyIds.length || !p.defaultCompanyId) return { ok: false, error: "NO_COMPANY_ACCESS" };
  if (providerId && providerId !== "google.com") return { ok: false, error: "PROVIDER_MISMATCH" };
  return { ok: true };
}
