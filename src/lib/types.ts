// SPM ECO shared TypeScript interfaces.
// These mirror the eventual backend contract; demo data and real
// Supabase reads both conform to these types.

export type CompanyStatus = "pending" | "active" | "suspended" | "archived";
export type CompanyPlan = "starter" | "professional" | "enterprise" | "custom";

export type AppRole =
  | "platform_super_admin"
  | "platform_admin"
  | "platform_support"
  | "platform_analytics_viewer"
  | "company_owner"
  | "company_admin"
  | "branch_manager"
  | "parking_operator"
  | "security_officer"
  | "finance_officer"
  | "report_viewer"
  | "cms_admin"
  | "content_editor";

export type ModuleKey =
  | "live_parking"
  | "advance_booking"
  | "dynamic_pricing"
  | "anpr"
  | "gate_control"
  | "qr_tickets"
  | "online_payments"
  | "cash_payments"
  | "staff_vehicles"
  | "delivery_vehicles"
  | "retail_parking"
  | "overstay_detection"
  | "security_alerts"
  | "multi_branch"
  | "reports"
  | "mobile_app"
  | "notifications"
  | "customer_support"
  | "language_sinhala"
  | "language_english";

export interface Company {
  id: string;
  name: string;
  code: string;
  businessType?: string | null;
  registrationNumber?: string | null;
  email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  address?: string | null;
  country?: string | null;
  timezone: string;
  currency: string;
  logoUrl?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
  status: CompanyStatus;
  plan: CompanyPlan;
  enabledModules: ModuleKey[];
  ownerUserId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Branch {
  id: string;
  companyId: string;
  name: string;
  code: string;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  phone?: string | null;
  timezone: string;
  totalCapacity: number;
  enabled: boolean;
  createdAt: string;
}

export type SlotStatus =
  | "available"
  | "occupied"
  | "reserved"
  | "overstay"
  | "staff"
  | "delivery"
  | "disabled"
  | "maintenance";

export interface ParkingSlot {
  id: string;
  companyId: string;
  branchId: string;
  floor: string;
  zone: string;
  number: string;
  status: SlotStatus;
  vehiclePlate?: string | null;
  entryAt?: string | null;
  bookingId?: string | null;
}

export interface Booking {
  id: string;
  companyId: string;
  branchId: string;
  customerName: string;
  vehiclePlate: string;
  slotNumber?: string | null;
  startAt: string;
  endAt: string;
  status: "confirmed" | "checked_in" | "completed" | "cancelled" | "no_show";
  amount: number;
  currency: string;
  paymentStatus: "pending" | "paid" | "refunded" | "failed";
}

export interface AnprEvent {
  id: string;
  companyId: string;
  branchId: string;
  plate: string;
  cameraId: string;
  direction: "in" | "out";
  confidence: number;
  createdAt: string;
  matched: boolean;
}

export interface SecurityAlert {
  id: string;
  companyId: string;
  branchId: string;
  severity: "info" | "warning" | "critical";
  title: string;
  description: string;
  createdAt: string;
  resolvedAt?: string | null;
}
