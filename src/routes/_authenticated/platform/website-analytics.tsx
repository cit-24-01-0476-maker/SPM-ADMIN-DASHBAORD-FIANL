import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/website-analytics")({
  component: () => (
    <GenericModulePage
      title="Website Analytics"
      description="Traffic, engagement, and inquiry conversion for the public website."
    />
  ),
});
