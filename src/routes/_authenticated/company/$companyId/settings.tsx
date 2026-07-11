import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/company/$companyId/settings")({
  component: () => (
    <GenericModulePage
      title="Company Settings"
      description="Branding, contact info, currency, timezone, and language preferences."
    />
  ),
});
