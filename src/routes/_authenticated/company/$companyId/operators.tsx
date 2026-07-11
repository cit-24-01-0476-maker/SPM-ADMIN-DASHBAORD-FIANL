import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/company/$companyId/operators")({
  component: () => (
    <GenericModulePage
      title="Operators"
      description="Company staff: managers, operators, security officers, finance officers."
    />
  ),
});
