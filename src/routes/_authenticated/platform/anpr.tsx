import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/anpr")({
  component: () => (
    <GenericModulePage
      title="ANPR"
      description="Automatic plate recognition events across all cameras."
    />
  ),
});
