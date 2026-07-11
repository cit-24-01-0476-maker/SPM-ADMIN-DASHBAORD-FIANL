import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/platform/mobile-app/content")({ component: AppContent });

const SECTIONS = [
  { key: "home_banner", label: "Home banner" },
  { key: "announcement", label: "Announcement" },
  { key: "featured", label: "Featured locations" },
  { key: "promotion", label: "Promotion" },
  { key: "help", label: "Help content" },
  { key: "faq", label: "FAQs" },
  { key: "booking_help", label: "Booking instructions" },
  { key: "payment_help", label: "Payment instructions" },
  { key: "retail_help", label: "Retail parking instructions" },
  { key: "terms", label: "Terms" },
  { key: "privacy", label: "Privacy" },
  { key: "emergency", label: "Emergency message" },
  { key: "maintenance", label: "Maintenance message" },
];

function AppContent() {
  const [lang, setLang] = useState<"en"|"si">("en");
  const [section, setSection] = useState(SECTIONS[0].key);
  return (
    <ModuleShell title="Mobile App Content" description="Bilingual (English / Sinhala) content served to the mobile app.">
      <Tabs value={lang} onValueChange={(v) => setLang(v as "en"|"si")}>
        <TabsList>
          <TabsTrigger value="en">English</TabsTrigger>
          <TabsTrigger value="si">සිංහල</TabsTrigger>
        </TabsList>
        <TabsContent value={lang}>
          <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
            <Card><CardHeader><CardTitle className="text-base">Sections</CardTitle></CardHeader>
              <CardContent className="space-y-1">
                {SECTIONS.map(s => (
                  <button key={s.key} onClick={()=>setSection(s.key)} className={`w-full rounded-md px-2 py-1.5 text-left text-sm ${section===s.key?"bg-primary/10 text-primary font-medium":"hover:bg-muted"}`}>
                    {s.label}
                  </button>
                ))}
              </CardContent>
            </Card>
            <Card><CardHeader><CardTitle className="text-base">{SECTIONS.find(s=>s.key===section)?.label} · {lang.toUpperCase()}</CardTitle></CardHeader>
              <CardContent className="grid gap-3">
                <div className="space-y-1"><Label>Title</Label><Input placeholder={lang==="en"?"Section title":"මාතෘකාව"}/></div>
                <div className="space-y-1"><Label>Body</Label><Textarea rows={10} placeholder={lang==="en"?"Content shown in the app…":"යෙදුමේ දිස්වන අන්තර්ගතය…"}/></div>
                <div className="flex justify-end"><Button onClick={()=>toast.success("Content saved (demo)")}>Save</Button></div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </ModuleShell>
  );
}
