import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/company-users")({
  component: () => (
    <GenericModulePage
      title="Company Users"
      description="Users assigned to specific companies with their roles."
    />
  ),
});
