import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/company/$companyId/branches")({
  component: () => (
    <GenericModulePage
      title="Branches"
      description="Manage branches, capacity, floors, zones, and enabled status."
    />
  ),
});
