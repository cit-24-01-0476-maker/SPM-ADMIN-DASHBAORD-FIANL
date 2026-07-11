import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/platform/mobile-app/versions")({ component: Versions });

const versions = [
  { v: "1.6.2", platform: "iOS + Android", released: "2026-07-01", status: "latest", notes: "Faster ANPR verification, retail overstay refinements." },
  { v: "1.6.0", platform: "iOS + Android", released: "2026-06-14", status: "supported", notes: "Sinhala UI improvements." },
  { v: "1.5.4", platform: "Android", released: "2026-05-20", status: "supported", notes: "Push notification fixes." },
  { v: "1.4.0", platform: "iOS + Android", released: "2026-03-10", status: "minimum", notes: "Minimum supported baseline." },
  { v: "1.3.2", platform: "iOS + Android", released: "2026-01-22", status: "deprecated", notes: "Below minimum version." },
];
const tone: Record<string,string> = {
  latest:"border-success/30 bg-success/10",
  supported:"bg-muted",
  minimum:"border-warning/30 bg-warning/10",
  deprecated:"border-destructive/30 bg-destructive/10",
};

function Versions() {
  return (
    <ModuleShell title="App Versions" description="Track released mobile app versions, minimum supported version and forced-update state.">
      <Card><CardContent className="p-0"><div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr><th className="p-3">Version</th><th className="p-3">Platform</th><th className="p-3">Released</th><th className="p-3">Status</th><th className="p-3">Notes</th></tr>
          </thead>
          <tbody>
            {versions.map(v => (
              <tr key={v.v} className="border-t">
                <td className="p-3 font-mono">{v.v}</td>
                <td className="p-3">{v.platform}</td>
                <td className="p-3 text-xs">{v.released}</td>
                <td className="p-3"><Badge variant="outline" className={tone[v.status]}>{v.status}</Badge></td>
                <td className="p-3 text-xs text-muted-foreground">{v.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div></CardContent></Card>
    </ModuleShell>
  );
}
