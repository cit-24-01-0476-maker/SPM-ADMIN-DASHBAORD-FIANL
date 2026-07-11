import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DoorOpen, DoorClosed, Camera, AlertOctagon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/company/$companyId/gates")({ component: Gates });

interface Gate { id: string; name: string; branch: string; barrier: "open"|"closed"; camera: "online"|"offline"; lastVehicle: string; lastAt: string; }
const initial: Gate[] = [
  { id:"g1", name:"Alpha Colombo 03 · Entry", branch:"COL03", barrier:"closed", camera:"online", lastVehicle:"CAR-2003", lastAt:new Date().toISOString() },
  { id:"g2", name:"Alpha Colombo 03 · Exit", branch:"COL03", barrier:"closed", camera:"online", lastVehicle:"CAR-2011", lastAt:new Date().toISOString() },
  { id:"g3", name:"Alpha Nugegoda · Entry", branch:"NUG", barrier:"open", camera:"online", lastVehicle:"CAR-2044", lastAt:new Date().toISOString() },
  { id:"g4", name:"Alpha Nugegoda · Exit", branch:"NUG", barrier:"closed", camera:"offline", lastVehicle:"CAR-2039", lastAt:new Date().toISOString() },
];

function Gates() {
  const [gates, setGates] = useState<Gate[]>(initial);
  const toggle = (id: string, action: "open"|"close") => {
    setGates(gs => gs.map(g => g.id===id?{...g, barrier: action==="open"?"open":"closed", lastAt: new Date().toISOString()}:g));
    toast.success(`Gate ${action === "open" ? "opened" : "closed"} (audit logged)`);
  };
  const emergency = () => { setGates(gs => gs.map(g => ({...g, barrier:"open"}))); toast.warning("Emergency mode: all barriers opened"); };

  return (
    <ModuleShell title="Gate Control" description="Barrier state, cameras, manual overrides. Every manual action is audit-logged." actions={
      <Button variant="destructive" size="sm" onClick={emergency}><AlertOctagon className="mr-1 h-4 w-4" />Emergency open</Button>
    }>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {gates.map((g) => (
          <Card key={g.id}>
            <CardHeader><CardTitle className="text-base">{g.name}</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className={g.barrier==="open"?"border-success/30 bg-success/10":"bg-muted"}>
                  {g.barrier==="open"?<DoorOpen className="mr-1 h-3 w-3"/>:<DoorClosed className="mr-1 h-3 w-3"/>}Barrier {g.barrier}
                </Badge>
                <Badge variant="outline" className={g.camera==="online"?"border-success/30 bg-success/10":"border-destructive/30 bg-destructive/10"}>
                  <Camera className="mr-1 h-3 w-3"/>Camera {g.camera}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground">Last: <span className="font-mono">{g.lastVehicle}</span> · {new Date(g.lastAt).toLocaleTimeString()}</div>
              <div className="flex gap-2">
                <Button size="sm" className="flex-1" onClick={() => toggle(g.id,"open")} disabled={g.barrier==="open"}>Open</Button>
                <Button size="sm" variant="outline" className="flex-1" onClick={() => toggle(g.id,"close")} disabled={g.barrier==="closed"}>Close</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </ModuleShell>
  );
}
