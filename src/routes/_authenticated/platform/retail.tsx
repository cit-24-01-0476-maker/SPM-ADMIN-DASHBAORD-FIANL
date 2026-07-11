import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/retail")({
  component: () => (
    <GenericModulePage
      title="Retail Parking"
      description="Free-tier retail parking rules and overstay charges."
    />
  ),
});
