import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/inquiries")({
  component: () => (
    <GenericModulePage
      title="Inquiries"
      description="Contact form submissions from the public website."
    />
  ),
});
