import { Badge } from "@/components/ui/badge";
import { DEMO_MODE } from "@/lib/demo";
import { FlaskConical } from "lucide-react";

export function DemoBadge({ compact = false }: { compact?: boolean }) {
  if (!DEMO_MODE) return null;
  return (
    <Badge variant="outline" className="gap-1 border-warning/40 bg-warning/10 text-warning-foreground">
      <FlaskConical className="h-3 w-3" />
      {compact ? "Demo" : "Demo Mode"}
    </Badge>
  );
}

export function DemoBanner({ children }: { children?: React.ReactNode }) {
  if (!DEMO_MODE) return null;
  return (
    <div className="rounded-md border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-muted-foreground">
      <span className="font-medium text-foreground">Demo Environment.</span>{" "}
      {children ?? "All operational data on this page is simulated and clearly labelled. Real values arrive once the backend API is connected."}
    </div>
  );
}
