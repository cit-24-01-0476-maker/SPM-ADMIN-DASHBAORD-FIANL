import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/live-parking")({
  component: () => (
    <GenericModulePage
      title="Live Parking (All Companies)"
      description="Global live parking view. Filter to any company or branch."
    />
  ),
});
