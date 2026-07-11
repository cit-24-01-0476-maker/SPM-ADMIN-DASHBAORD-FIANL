import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { demoAnpr } from "@/lib/demo";
import { ScanLine, ArrowRightLeft, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/company/$companyId/anpr")({ component: Anpr });

function Anpr() {
  const { companyId } = useParams({ from: "/_authenticated/company/$companyId/anpr" });
  const [rows, setRows] = useState(() => demoAnpr(companyId));

  const approve = (id: string) => { setRows(r => r.map(a => a.id===id?{...a,matched:true}:a)); toast.success("Approved"); };
  const reject = (id: string) => { setRows(r => r.filter(a => a.id!==id)); toast.info("Rejected"); };

  return (
    <ModuleShell title="ANPR" description="Automatic plate recognition events. Approve, reject, correct plates and view gate response.">
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                <tr><th className="p-3">Plate</th><th className="p-3">Camera</th><th className="p-3">Direction</th><th className="p-3">Confidence</th><th className="p-3">Access</th><th className="p-3">When</th><th className="p-3 text-right">Actions</th></tr>
              </thead>
              <tbody>
                {rows.map((e) => (
                  <tr key={e.id} className="border-t">
                    <td className="p-3 font-mono flex items-center gap-2"><ScanLine className="h-4 w-4 text-primary" />{e.plate}</td>
                    <td className="p-3">{e.cameraId}</td>
                    <td className="p-3"><Badge variant="outline" className={e.direction==="in"?"border-success/30 bg-success/10":"border-primary/30 bg-primary/10"}><ArrowRightLeft className="mr-1 h-3 w-3" />{e.direction.toUpperCase()}</Badge></td>
                    <td className="p-3 tabular-nums">{(e.confidence*100).toFixed(1)}%</td>
                    <td className="p-3">{e.matched ? <Badge variant="outline" className="border-success/30 bg-success/10">Granted</Badge> : <Badge variant="outline" className="border-warning/30 bg-warning/10">Unmatched</Badge>}</td>
                    <td className="p-3 text-xs text-muted-foreground">{new Date(e.createdAt).toLocaleTimeString()}</td>
                    <td className="p-3">
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => approve(e.id)}><CheckCircle2 className="mr-1 h-3.5 w-3.5" />Approve</Button>
                        <Button size="sm" variant="ghost" onClick={() => reject(e.id)}><XCircle className="mr-1 h-3.5 w-3.5" />Reject</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </ModuleShell>
  );
}
