import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/gates")({
  component: () => (
    <GenericModulePage
      title="Gates"
      description="Entry/exit gate devices and their health."
    />
  ),
});
