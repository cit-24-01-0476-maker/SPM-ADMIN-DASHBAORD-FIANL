// Demo data + demo-mode flag.
// Flag is on until VITE_OPERATOR_DEMO_MODE=false explicitly disables it.
import type {
  Company,
  Branch,
  ParkingSlot,
  Booking,
  AnprEvent,
  SecurityAlert,
  SlotStatus,
} from "./types";
import { DEFAULT_ENABLED } from "./modules";

export const DEMO_MODE =
  (import.meta.env.VITE_OPERATOR_DEMO_MODE ?? "true") !== "false";

const now = () => new Date().toISOString();

export const DEMO_COMPANIES: Company[] = [
  {
    id: "co-demo-alpha",
    name: "Alpha City Parking",
    code: "ALPHA",
    businessType: "Shopping mall parking",
    email: "ops@alphacity.example",
    phone: "+94 11 555 0100",
    whatsapp: "+94 71 555 0100",
    address: "20 Galle Road, Colombo 03",
    country: "Sri Lanka",
    timezone: "Asia/Colombo",
    currency: "LKR",
    logoUrl: null,
    primaryColor: "#0EA5A4",
    secondaryColor: "#0369A1",
    status: "active",
    plan: "professional",
    enabledModules: DEFAULT_ENABLED,
    ownerUserId: null,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "co-demo-metro",
    name: "Metro Park Solutions",
    code: "METRO",
    businessType: "Office tower parking",
    email: "hello@metropark.example",
    phone: "+94 11 555 0200",
    whatsapp: null,
    address: "World Trade Center, Colombo 01",
    country: "Sri Lanka",
    timezone: "Asia/Colombo",
    currency: "LKR",
    logoUrl: null,
    primaryColor: "#7C3AED",
    secondaryColor: "#0EA5E9",
    status: "active",
    plan: "enterprise",
    enabledModules: [...DEFAULT_ENABLED, "dynamic_pricing", "language_sinhala"],
    ownerUserId: null,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "co-demo-harbor",
    name: "Harbor Valet Co.",
    code: "HARBOR",
    businessType: "Hotel valet",
    email: "front@harborvalet.example",
    phone: "+94 11 555 0300",
    whatsapp: null,
    address: "Marine Drive, Colombo 04",
    country: "Sri Lanka",
    timezone: "Asia/Colombo",
    currency: "LKR",
    logoUrl: null,
    primaryColor: "#DC2626",
    secondaryColor: "#111827",
    status: "suspended",
    plan: "starter",
    enabledModules: ["live_parking", "cash_payments", "reports", "language_english"],
    ownerUserId: null,
    createdAt: now(),
    updatedAt: now(),
  },
];

export const DEMO_BRANCHES: Branch[] = [
  { id: "br-1", companyId: "co-demo-alpha", name: "Alpha Colombo 03", code: "COL03", timezone: "Asia/Colombo", totalCapacity: 240, enabled: true, address: "Galle Road", createdAt: now() },
  { id: "br-2", companyId: "co-demo-alpha", name: "Alpha Nugegoda", code: "NUG", timezone: "Asia/Colombo", totalCapacity: 120, enabled: true, address: "High Level Road", createdAt: now() },
  { id: "br-3", companyId: "co-demo-metro", name: "Metro WTC", code: "WTC", timezone: "Asia/Colombo", totalCapacity: 480, enabled: true, address: "WTC Colombo", createdAt: now() },
  { id: "br-4", companyId: "co-demo-metro", name: "Metro Havelock", code: "HAV", timezone: "Asia/Colombo", totalCapacity: 180, enabled: true, address: "Havelock Road", createdAt: now() },
  { id: "br-5", companyId: "co-demo-harbor", name: "Harbor Hotel", code: "HH", timezone: "Asia/Colombo", totalCapacity: 60, enabled: false, address: "Marine Drive", createdAt: now() },
];

const statuses: SlotStatus[] = ["available","available","available","occupied","occupied","reserved","overstay","staff","delivery","maintenance"];
const rand = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

export function demoSlots(companyId: string, branchId: string, count = 40): ParkingSlot[] {
  return Array.from({ length: count }, (_, i) => {
    const status = statuses[i % statuses.length];
    return {
      id: `${branchId}-slot-${i + 1}`,
      companyId,
      branchId,
      floor: `L${Math.floor(i / 20) + 1}`,
      zone: String.fromCharCode(65 + (Math.floor(i / 10) % 4)),
      number: String(i + 1).padStart(3, "0"),
      status,
      vehiclePlate: status === "available" || status === "maintenance" || status === "disabled" ? null : `WP-${1000 + i}`,
      entryAt: status === "occupied" || status === "overstay" ? now() : null,
    };
  });
}

export function demoBookings(companyId: string): Booking[] {
  return Array.from({ length: 12 }, (_, i) => ({
    id: `${companyId}-bk-${i + 1}`,
    companyId,
    branchId: i % 2 === 0 ? "br-1" : "br-2",
    customerName: rand(["Kavindu Perera","Nadeeka Silva","Ruwan Fernando","Tharushi Jayasuriya","Ashan Weerasinghe","Ishara Bandara"]),
    vehiclePlate: `CAR-${2000 + i}`,
    slotNumber: String(10 + i).padStart(3, "0"),
    startAt: now(),
    endAt: now(),
    status: rand(["confirmed","checked_in","completed","cancelled"] as const),
    amount: 250 + i * 50,
    currency: "LKR",
    paymentStatus: rand(["pending","paid","paid","paid"] as const),
  }));
}

export function demoAnpr(companyId: string): AnprEvent[] {
  return Array.from({ length: 15 }, (_, i) => ({
    id: `${companyId}-anpr-${i}`,
    companyId,
    branchId: i % 2 === 0 ? "br-1" : "br-2",
    plate: `WP-${3000 + i}`,
    cameraId: `CAM-${(i % 4) + 1}`,
    direction: i % 2 === 0 ? "in" : "out",
    confidence: 0.85 + (i % 10) * 0.01,
    createdAt: now(),
    matched: i % 3 !== 0,
  }));
}

export function demoAlerts(companyId: string): SecurityAlert[] {
  return [
    { id: `${companyId}-al-1`, companyId, branchId: "br-1", severity: "critical", title: "Blacklisted plate at entry", description: "Vehicle WP-9999 flagged.", createdAt: now() },
    { id: `${companyId}-al-2`, companyId, branchId: "br-2", severity: "warning", title: "Overstay > 4h", description: "3 vehicles exceeded threshold.", createdAt: now() },
    { id: `${companyId}-al-3`, companyId, branchId: "br-1", severity: "info", title: "Camera offline", description: "CAM-02 reconnected.", createdAt: now(), resolvedAt: now() },
  ];
}
