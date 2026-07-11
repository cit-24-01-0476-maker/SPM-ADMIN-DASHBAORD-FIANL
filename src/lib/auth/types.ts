export type AccountType = "platform" | "company" | "mobile_control";
export type ProfileStatus = "pending" | "active" | "suspended" | "disabled";
export type AuthProviderId = "google.com" | "password";

export const PLATFORM_ROLES = [
  "platform_super_admin",
  "platform_admin",
  "platform_support",
  "platform_analytics_viewer",
] as const;

export const COMPANY_ROLES = [
  "company_owner",
  "company_admin",
  "branch_manager",
  "parking_operator",
  "security_officer",
  "finance_officer",
  "report_viewer",
] as const;

export const MOBILE_CONTROL_ROLES = [
  "platform_super_admin",
  "platform_admin",
  "mobile_app_admin",
  "mobile_content_editor",
  "mobile_support",
  "company_owner",
  "company_admin",
] as const;

export type PlatformRole = (typeof PLATFORM_ROLES)[number];
export type CompanyRole = (typeof COMPANY_ROLES)[number];
export type MobileControlRole = (typeof MOBILE_CONTROL_ROLES)[number];
export type AnyRole = PlatformRole | CompanyRole | MobileControlRole | string;

export interface AccessProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  accountType: AccountType;
  role: AnyRole;
  status: ProfileStatus;
  authProvider: AuthProviderId;
  companyIds: string[];
  branchIds: string[];
  defaultCompanyId: string | null;
  allowedModules: string[];
  permissions: string[];
  createdAt?: string;
  createdBy?: string;
  updatedAt?: string;
  updatedBy?: string;
  lastLoginAt?: string | null;
  lastLoginProvider?: string | null;
}

export function isPlatformRole(r: string): r is PlatformRole {
  return (PLATFORM_ROLES as readonly string[]).includes(r);
}
export function isCompanyRole(r: string): r is CompanyRole {
  return (COMPANY_ROLES as readonly string[]).includes(r);
}
export function isMobileControlRole(r: string): r is MobileControlRole {
  return (MOBILE_CONTROL_ROLES as readonly string[]).includes(r);
}
