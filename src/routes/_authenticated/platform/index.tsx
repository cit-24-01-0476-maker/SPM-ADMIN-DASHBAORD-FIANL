import { createFileRoute, Navigate } from "@tanstack/react-router";
export const Route = createFileRoute("/_authenticated/platform/")({
  component: () => <Navigate to="/platform/dashboard" replace />,
});
