import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/company/$companyId/vehicles")({
  component: () => (
    <GenericModulePage
      title="Vehicles"
      description="Registered customer, staff, and delivery vehicles."
    />
  ),
});
