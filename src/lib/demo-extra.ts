// Extra demo data for deepened modules — bookings, payments, retail, audit, notifications, app users, integrations.
const now = () => new Date();
const iso = (d: Date) => d.toISOString();
const minsAgo = (m: number) => iso(new Date(Date.now() - m * 60_000));

export interface DemoPayment {
  id: string; companyId: string; bookingId: string; vehicle: string; customer: string;
  amount: number; currency: string; method: "card" | "wallet" | "cash" | "qr";
  status: "captured" | "pending" | "failed" | "refunded"; reference: string; at: string;
}
export function demoPayments(companyId: string): DemoPayment[] {
  const names = ["Kavindu Perera","Nadeeka Silva","Ruwan Fernando","Tharushi Jayasuriya","Ashan Weerasinghe"];
  const methods: DemoPayment["method"][] = ["card","wallet","cash","qr"];
  const status: DemoPayment["status"][] = ["captured","captured","captured","pending","failed","refunded"];
  return Array.from({ length: 14 }, (_, i) => ({
    id: `${companyId}-pay-${i+1}`,
    companyId,
    bookingId: `${companyId}-bk-${(i%12)+1}`,
    vehicle: `CAR-${2000+i}`,
    customer: names[i % names.length],
    amount: 250 + i * 75,
    currency: "LKR",
    method: methods[i % 4],
    status: status[i % status.length],
    reference: `TX${100000 + i * 37}`,
    at: minsAgo(i * 12),
  }));
}

export interface DemoRetail {
  id: string; branchId: string; vehicle: string; entryAt: string;
  freeMinutes: number; overstayMinutes: number; charge: number; paid: boolean; gate: "closed"|"opened";
}
export function demoRetail(): DemoRetail[] {
  return Array.from({ length: 10 }, (_, i) => {
    const free = 120;
    const dur = 60 + i * 25;
    return {
      id: `retail-${i+1}`, branchId: i%2===0?"br-1":"br-2",
      vehicle: `CAR-${4000+i}`, entryAt: minsAgo(dur),
      freeMinutes: free, overstayMinutes: Math.max(0, dur - free),
      charge: Math.max(0, dur - free) * 5, paid: i%3!==0, gate: i%4===0?"opened":"closed",
    };
  });
}

export interface DemoAuditLog {
  id: string; at: string; actor: string; action: string; target: string; scope: "platform"|"company"; severity: "info"|"warn"|"critical";
}
export function demoAudit(): DemoAuditLog[] {
  const rows: DemoAuditLog[] = [
    { id:"1", at: minsAgo(5), actor:"admin@spmeco", action:"company.activate", target:"Metro Park Solutions", scope:"platform", severity:"info" },
    { id:"2", at: minsAgo(23), actor:"admin@spmeco", action:"company.create", target:"Alpha City Parking", scope:"platform", severity:"info" },
    { id:"3", at: minsAgo(45), actor:"ops@alphacity", action:"gate.override_open", target:"Alpha Colombo 03 · Gate 2", scope:"company", severity:"warn" },
    { id:"4", at: minsAgo(90), actor:"finance@metropark", action:"payment.refund", target:"TX100237", scope:"company", severity:"warn" },
    { id:"5", at: minsAgo(180), actor:"admin@spmeco", action:"user.role_grant", target:"ruwan@metropark", scope:"platform", severity:"info" },
    { id:"6", at: minsAgo(240), actor:"security@alpha", action:"alert.resolve", target:"Overstay > 4h", scope:"company", severity:"info" },
    { id:"7", at: minsAgo(360), actor:"admin@spmeco", action:"pricing.update", target:"Alpha City Parking", scope:"platform", severity:"info" },
    { id:"8", at: minsAgo(720), actor:"system", action:"anpr.low_confidence", target:"CAM-03", scope:"company", severity:"critical" },
  ];
  return rows;
}

export interface DemoAppUser {
  id: string; name: string; email: string; phone: string; status: "active"|"disabled"|"blocked";
  vehicles: number; bookings: number; language: "en"|"si"; lastActive: string;
}
export function demoAppUsers(): DemoAppUser[] {
  const names = ["Kavindu Perera","Nadeeka Silva","Ruwan Fernando","Tharushi Jayasuriya","Ashan Weerasinghe","Ishara Bandara","Dilan Wickrama","Sanduni Alahakoon"];
  const status: DemoAppUser["status"][] = ["active","active","active","disabled","active","blocked","active","active"];
  return names.map((n, i) => ({
    id: `u-${i+1}`, name: n,
    email: n.toLowerCase().replace(/\s+/g,".") + "@example.com",
    phone: `+94 71 ${String(100000 + i*911).slice(0,3)} ${String(1000+i*77).slice(0,4)}`,
    status: status[i],
    vehicles: 1 + (i%3), bookings: 5 + i*3,
    language: i%3===0?"si":"en",
    lastActive: minsAgo(i * 34),
  }));
}

export interface DemoNotification {
  id: string; title: string; body: string; audience: string; sentAt: string; delivered: number; opened: number;
}
export function demoNotifications(): DemoNotification[] {
  return [
    { id:"n1", title:"Weekend 20% off retail parking", body:"Enjoy discounted rates at Alpha Colombo 03.", audience:"All users · EN", sentAt: minsAgo(60), delivered: 12904, opened: 4210 },
    { id:"n2", title:"System maintenance Sunday 02:00", body:"App may be briefly unavailable.", audience:"All users", sentAt: minsAgo(6*60), delivered: 12800, opened: 3980 },
    { id:"n3", title:"Booking reminder", body:"Your parking starts in 30 minutes.", audience:"Booking · #BK-2311", sentAt: minsAgo(180), delivered: 1, opened: 1 },
    { id:"n4", title:"Overstay warning", body:"Your free retail time is ending in 10 minutes.", audience:"Retail · Alpha Nugegoda", sentAt: minsAgo(30), delivered: 6, opened: 4 },
  ];
}

export interface DemoService {
  key: string; label: string; status: "healthy"|"warning"|"not_configured"|"offline"|"error"; latencyMs?: number; note?: string;
}
export function demoServices(): DemoService[] {
  return [
    { key:"auth", label:"Authentication", status:"healthy", latencyMs: 82 },
    { key:"db", label:"Primary Database", status:"healthy", latencyMs: 34 },
    { key:"api", label:"Operator API", status:"not_configured", note:"VITE_OPERATOR_API_URL not set" },
    { key:"pg", label:"PostgreSQL", status:"healthy", latencyMs: 41 },
    { key:"redis", label:"Redis", status:"not_configured" },
    { key:"ws", label:"WebSocket / Socket.io", status:"not_configured" },
    { key:"mobile", label:"Mobile API", status:"warning", latencyMs: 512, note:"Elevated latency" },
    { key:"anpr", label:"ANPR Service", status:"healthy", latencyMs: 120 },
    { key:"gates", label:"Gate Devices", status:"warning", note:"1 of 12 offline" },
    { key:"pay", label:"Payment Gateway", status:"healthy", latencyMs: 210 },
    { key:"push", label:"Notifications", status:"healthy", latencyMs: 95 },
    { key:"storage", label:"Storage", status:"healthy" },
    { key:"email", label:"Email Service", status:"not_configured" },
  ];
}
