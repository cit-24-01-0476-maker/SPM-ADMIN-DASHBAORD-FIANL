import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard, Building2, PlusCircle, Users, Smartphone, Bell, Megaphone,
  Sliders, Globe, LineChart, Plug, Shield, Activity, Cog, MapPin, CalendarClock,
  Car, ScanLine, DoorOpen, Tags, CreditCard, Store, AlertTriangle, FileBarChart,
  UserCog, KeyRound, ScrollText, GaugeCircle, ChevronsRight, Waypoints, Layers, Wallet,
} from "lucide-react";

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  params?: Record<string, string>;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export function platformNav(): NavGroup[] {
  return [
    {
      label: "Overview",
      items: [
        { label: "Central Dashboard", to: "/platform/dashboard", icon: LayoutDashboard },
        { label: "Live Operations", to: "/platform/live-operations", icon: Activity },
        { label: "Alerts", to: "/platform/alerts", icon: AlertTriangle },
      ],
    },
    {
      label: "Companies",
      items: [
        { label: "All Companies", to: "/platform/companies", icon: Building2 },
        { label: "Add Company", to: "/platform/companies/new", icon: PlusCircle },
        { label: "Onboarding Wizard", to: "/platform/companies/onboarding", icon: ChevronsRight },
        { label: "Branches", to: "/platform/branches", icon: MapPin },
        { label: "Company Users", to: "/platform/company-users", icon: Users },
        { label: "Company Plans", to: "/platform/plans", icon: Layers },
      ],
    },
    {
      label: "Mobile App",
      items: [
        { label: "App Dashboard", to: "/platform/mobile-app", icon: Smartphone },
        { label: "App Content", to: "/platform/mobile-app/content", icon: Megaphone },
        { label: "Banners", to: "/platform/mobile-app/banners", icon: Waypoints },
        { label: "Notifications", to: "/platform/mobile-app/notifications", icon: Bell },
        { label: "Remote Configuration", to: "/platform/mobile-app/config", icon: Sliders },
        { label: "App Users", to: "/platform/mobile-app/users", icon: Users },
        { label: "App Versions", to: "/platform/mobile-app/versions", icon: ChevronsRight },
      ],
    },
    {
      label: "Parking Operations",
      items: [
        { label: "Live Parking", to: "/platform/live-parking", icon: Car },
        { label: "Bookings", to: "/platform/bookings", icon: CalendarClock },
        { label: "Vehicles", to: "/platform/vehicles", icon: Car },
        { label: "ANPR", to: "/platform/anpr", icon: ScanLine },
        { label: "Gates", to: "/platform/gates", icon: DoorOpen },
        { label: "Pricing", to: "/platform/pricing", icon: Tags },
        { label: "Payments", to: "/platform/payments", icon: CreditCard },
        { label: "Retail Parking", to: "/platform/retail", icon: Store },
      ],
    },
    {
      label: "Website",
      items: [
        { label: "Website CMS", to: "/platform/website-cms", icon: Globe },
        { label: "Website Analytics", to: "/platform/website-analytics", icon: LineChart },
        { label: "Live Visitors", to: "/platform/live-visitors", icon: GaugeCircle },
        { label: "Inquiries", to: "/platform/inquiries", icon: Bell },
      ],
    },
    {
      label: "Reporting",
      items: [
        { label: "Global Reports", to: "/platform/reports", icon: FileBarChart },
        { label: "Company Reports", to: "/platform/company-reports", icon: FileBarChart },
        { label: "Revenue", to: "/platform/revenue", icon: Wallet },
        { label: "Audit Logs", to: "/platform/audit-logs", icon: ScrollText },
      ],
    },
    {
      label: "System",
      items: [
        { label: "Platform Users", to: "/platform/users", icon: UserCog },
        { label: "Roles & Permissions", to: "/platform/roles", icon: KeyRound },
        { label: "Integrations", to: "/platform/integrations", icon: Plug },
        { label: "System Health", to: "/platform/system-health", icon: Shield },
        { label: "Firebase Setup", to: "/platform/firebase-setup", icon: Shield },
        { label: "API Management", to: "/platform/api", icon: Plug },
        { label: "Settings", to: "/platform/settings", icon: Cog },
      ],
    },
  ];
}

export function companyNav(companyId: string): NavGroup[] {
  const p = (path: string) => `/company/${companyId}${path}`;
  return [
    {
      label: "Overview",
      items: [
        { label: "Dashboard", to: p("/dashboard"), icon: LayoutDashboard },
        { label: "Live Parking", to: p("/live-parking"), icon: Car },
        { label: "Alerts", to: p("/alerts"), icon: AlertTriangle },
      ],
    },
    {
      label: "Operations",
      items: [
        { label: "Bookings", to: p("/bookings"), icon: CalendarClock },
        { label: "Vehicles", to: p("/vehicles"), icon: Car },
        { label: "ANPR", to: p("/anpr"), icon: ScanLine },
        { label: "Gates", to: p("/gates"), icon: DoorOpen },
        { label: "Retail Parking", to: p("/retail"), icon: Store },
      ],
    },
    {
      label: "Commerce",
      items: [
        { label: "Pricing", to: p("/pricing"), icon: Tags },
        { label: "Payments", to: p("/payments"), icon: CreditCard },
        { label: "Reports", to: p("/reports"), icon: FileBarChart },
      ],
    },
    {
      label: "Company",
      items: [
        { label: "Branches", to: p("/branches"), icon: MapPin },
        { label: "Operators", to: p("/operators"), icon: Users },
        { label: "Mobile App", to: p("/mobile-app"), icon: Smartphone },
        { label: "Settings", to: p("/settings"), icon: Cog },
      ],
    },
  ];
}
