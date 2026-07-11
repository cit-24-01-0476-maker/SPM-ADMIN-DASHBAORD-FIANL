import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/payments")({
  component: () => (
    <GenericModulePage
      title="Payments"
      description="Payments, refunds, gateway health, and reconciliation."
    />
  ),
});
