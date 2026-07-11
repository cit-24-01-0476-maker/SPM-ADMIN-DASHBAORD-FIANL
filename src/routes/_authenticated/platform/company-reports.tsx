import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/company-reports")({
  component: () => (
    <GenericModulePage
      title="Company Reports"
      description="Company-scoped operational reports."
    />
  ),
});
