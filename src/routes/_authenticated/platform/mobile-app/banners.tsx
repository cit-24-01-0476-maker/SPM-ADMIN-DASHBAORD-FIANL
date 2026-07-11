import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/platform/mobile-app/banners")({ component: Banners });

interface Banner { id: string; title: string; cta: string; url: string; active: boolean; lang: "en"|"si"; }
const init: Banner[] = [
  { id:"b1", title:"Weekend 20% off retail parking", cta:"Explore", url:"https://spmeco.example/promo", active: true, lang:"en" },
  { id:"b2", title:"සති අන්තයේ 20% වට්ටමක්", cta:"බලන්න", url:"https://spmeco.example/promo", active: true, lang:"si" },
  { id:"b3", title:"Featured: Metro WTC", cta:"Book now", url:"https://spmeco.example/metro", active: false, lang:"en" },
];

function Banners() {
  const [rows, setRows] = useState<Banner[]>(init);
  const add = () => setRows(r => [{ id: `b${Date.now()}`, title:"New banner", cta:"Learn more", url:"", active:false, lang:"en" }, ...r]);
  const remove = (id: string) => { setRows(r => r.filter(b => b.id!==id)); toast.info("Removed"); };
  const toggle = (id: string) => setRows(r => r.map(b => b.id===id?{...b,active:!b.active}:b));
  const update = (id: string, patch: Partial<Banner>) => setRows(r => r.map(b => b.id===id?{...b,...patch}:b));

  return (
    <ModuleShell title="Home banners" description="Banners shown on the mobile app home screen." actions={
      <Button size="sm" onClick={add}><Plus className="mr-1 h-4 w-4"/>Add banner</Button>
    }>
      <div className="grid gap-3">
        {rows.map(b => (
          <Card key={b.id}><CardContent className="p-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="grid gap-2 sm:grid-cols-3">
              <Input value={b.title} onChange={(e)=>update(b.id,{title:e.target.value})} placeholder="Title"/>
              <Input value={b.cta} onChange={(e)=>update(b.id,{cta:e.target.value})} placeholder="CTA"/>
              <Input value={b.url} onChange={(e)=>update(b.id,{url:e.target.value})} placeholder="URL"/>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="uppercase">{b.lang}</Badge>
              <Switch checked={b.active} onCheckedChange={()=>toggle(b.id)}/>
              <Button size="icon" variant="ghost" onClick={()=>remove(b.id)}><Trash2 className="h-4 w-4"/></Button>
            </div>
          </CardContent></Card>
        ))}
      </div>
      <div className="flex justify-end"><Button onClick={()=>toast.success("Banners saved (demo)")}>Save</Button></div>
    </ModuleShell>
  );
}
