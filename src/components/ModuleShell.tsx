import type { ReactNode } from "react";
import { DemoBadge, DemoBanner } from "./DemoBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ModuleShell({
  title,
  description,
  actions,
  children,
  demoNote,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children?: ReactNode;
  demoNote?: string;
}) {
  return (
    <div className="flex flex-col gap-4 p-4 sm:p-6">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:flex sm:flex-wrap sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-xl font-semibold sm:text-2xl">{title}</h1>
            <DemoBadge />
          </div>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
      <DemoBanner>{demoNote}</DemoBanner>
      {children}
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </CardContent>
    </Card>
  );
}
