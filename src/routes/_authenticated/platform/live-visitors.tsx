import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/live-visitors")({
  component: () => (
    <GenericModulePage
      title="Live Visitors"
      description="Real-time visitor stream on the public website."
    />
  ),
});
