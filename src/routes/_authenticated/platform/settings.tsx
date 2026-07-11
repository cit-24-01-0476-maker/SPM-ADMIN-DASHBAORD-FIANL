import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/settings")({
  component: () => (
    <GenericModulePage
      title="Platform Settings"
      description="Global platform configuration."
    />
  ),
});
