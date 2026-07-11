import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/company/$companyId/mobile-app")({
  component: () => (
    <GenericModulePage
      title="Mobile App Settings"
      description="Company-scoped mobile app content, visibility, and notification rules."
    />
  ),
});
