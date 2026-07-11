import { createFileRoute, Navigate } from "@tanstack/react-router";

// Legacy Supabase auth route — retained as redirect. Firebase auth uses the
// portal-specific login pages: /platform/login, /company/login, /platform/mobile-app/login.
export const Route = createFileRoute("/auth")({
  component: () => <Navigate to="/platform/login" replace />,
});
