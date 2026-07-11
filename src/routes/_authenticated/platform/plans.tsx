import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/plans")({
  component: () => (
    <GenericModulePage
      title="Company Plans"
      description="Starter, Professional, Enterprise, and Custom plan definitions and limits."
    />
  ),
});
