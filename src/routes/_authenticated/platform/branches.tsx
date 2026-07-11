import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/branches")({
  component: () => (
    <GenericModulePage
      title="All Branches"
      description="Every branch across every company on the platform."
    />
  ),
});
