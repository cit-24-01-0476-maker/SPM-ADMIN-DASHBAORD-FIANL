// Generic factory to spin up simple module pages that render a titled
// ModuleShell with a description and content slot. Reduces boilerplate
// across ~50 route files scaffolded in the initial platform build.
import { ModuleShell, EmptyState } from "@/components/ModuleShell";
import type { ReactNode } from "react";

export function GenericModulePage({
  title,
  description,
  emptyTitle,
  emptyDescription,
  demoNote,
  children,
}: {
  title: string;
  description?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  demoNote?: string;
  children?: ReactNode;
}) {
  return (
    <ModuleShell title={title} description={description} demoNote={demoNote}>
      {children ?? (
        <EmptyState
          title={emptyTitle ?? `${title} — awaiting backend`}
          description={emptyDescription ?? "This module's UI is scaffolded with the exact interface the backend API will use. Real data will populate here once the operator API is connected."}
        />
      )}
    </ModuleShell>
  );
}
