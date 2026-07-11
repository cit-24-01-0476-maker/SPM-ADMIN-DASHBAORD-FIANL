import type { ModuleKey } from "./types";

export interface ModuleDefinition {
  key: ModuleKey;
  label: string;
  description: string;
  category: "operations" | "commerce" | "vehicles" | "platform" | "language";
}

export const MODULES: ModuleDefinition[] = [
  { key: "live_parking", label: "Live Parking", description: "Real-time slot occupancy view", category: "operations" },
  { key: "advance_booking", label: "Advance Booking", description: "Pre-book slots online", category: "operations" },
  { key: "dynamic_pricing", label: "Dynamic Pricing", description: "Peak / off-peak / event pricing", category: "commerce" },
  { key: "anpr", label: "ANPR", description: "Automatic plate recognition", category: "operations" },
  { key: "gate_control", label: "Gate Control", description: "Barrier and gate automation", category: "operations" },
  { key: "qr_tickets", label: "QR Tickets", description: "QR ticket generation and scan", category: "operations" },
  { key: "online_payments", label: "Online Payments", description: "Card, wallet, gateway", category: "commerce" },
  { key: "cash_payments", label: "Cash Payments", description: "Manual cash reconciliation", category: "commerce" },
  { key: "staff_vehicles", label: "Staff Vehicles", description: "Whitelisted staff plates", category: "vehicles" },
  { key: "delivery_vehicles", label: "Delivery Vehicles", description: "Short-stay / loading bay", category: "vehicles" },
  { key: "retail_parking", label: "Retail Parking", description: "Free-tier + overstay", category: "commerce" },
  { key: "overstay_detection", label: "Overstay Detection", description: "Auto-detect overstays", category: "operations" },
  { key: "security_alerts", label: "Security Alerts", description: "Blacklist / suspicious plate alerts", category: "operations" },
  { key: "multi_branch", label: "Multi-branch Management", description: "Multiple physical locations", category: "platform" },
  { key: "reports", label: "Reports", description: "Operational and financial reports", category: "platform" },
  { key: "mobile_app", label: "Mobile App", description: "Customer-facing mobile app", category: "platform" },
  { key: "notifications", label: "Notifications", description: "Push / SMS / email", category: "platform" },
  { key: "customer_support", label: "Customer Support", description: "In-app support tickets", category: "platform" },
  { key: "language_english", label: "English", description: "English UI", category: "language" },
  { key: "language_sinhala", label: "Sinhala", description: "සිංහල UI", category: "language" },
];

export const DEFAULT_ENABLED: ModuleKey[] = [
  "live_parking",
  "advance_booking",
  "anpr",
  "gate_control",
  "qr_tickets",
  "online_payments",
  "cash_payments",
  "retail_parking",
  "overstay_detection",
  "security_alerts",
  "multi_branch",
  "reports",
  "mobile_app",
  "notifications",
  "language_english",
];
