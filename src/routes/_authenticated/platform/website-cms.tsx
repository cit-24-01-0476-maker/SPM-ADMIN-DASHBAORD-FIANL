import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/website-cms")({
  component: () => (
    <GenericModulePage
      title="Website CMS"
      description="Public marketing site content management. Reuses the existing bilingual CMS architecture; opens with SSO."
    />
  ),
});
