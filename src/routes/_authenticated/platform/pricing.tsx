import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/pricing")({
  component: () => (
    <GenericModulePage
      title="Pricing"
      description="Dynamic pricing rule library and per-company overrides."
    />
  ),
});
