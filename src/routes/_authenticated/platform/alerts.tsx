import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/alerts")({
  component: () => (
    <GenericModulePage
      title="Alerts"
      description="Critical security and operational alerts across all companies."
    />
  ),
});
