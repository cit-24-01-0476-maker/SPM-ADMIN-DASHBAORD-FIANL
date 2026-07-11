import { createFileRoute } from "@tanstack/react-router";
import { GenericModulePage } from "@/components/GenericModulePage";

export const Route = createFileRoute("/_authenticated/platform/bookings")({
  component: () => (
    <GenericModulePage
      title="Bookings (All Companies)"
      description="All bookings across the platform."
    />
  ),
});
