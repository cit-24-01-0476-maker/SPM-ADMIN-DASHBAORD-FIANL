import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/AuthProvider";
import { LogOut } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";

export function TopBar({ context, right }: { context?: ReactNode; right?: ReactNode }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { signOutUser, accessProfile } = useAuth();

  const onSignOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await signOutUser();
    const to =
      accessProfile?.accountType === "company"
        ? ("/company/login" as const)
        : accessProfile?.accountType === "mobile_control"
          ? ("/platform/mobile-app/login" as const)
          : ("/platform/login" as const);
    navigate({ to, replace: true });
  };

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b bg-background/95 px-3 backdrop-blur">
      <SidebarTrigger />
      <div className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{context}</div>
      <div className="flex items-center gap-2">
        {right}
        <Button variant="ghost" size="sm" onClick={onSignOut} className="gap-1">
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sign out</span>
        </Button>
      </div>
    </header>
  );
}
