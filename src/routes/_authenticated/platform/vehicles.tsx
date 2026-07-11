import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/vehicles")({
  component: () => (
    <GenericModulePage
      title="Vehicles"
      description="Registered customer vehicles across all companies."
    />
  ),
});
