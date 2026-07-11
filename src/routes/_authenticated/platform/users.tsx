import { createFileRoute } from "@tanstack/react-router";
import { ModuleShell } from "@/components/ModuleShell";
import { useAuth } from "@/lib/auth/AuthProvider";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { Search, ShieldOff, ShieldCheck, Ban, KeyRound, Info } from "lucide-react";
import type { AccessProfile } from "@/lib/auth/types";
import { collection, doc, getDocs, orderBy, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { firebaseAuth, firestore } from "@/lib/firebase/client";
import { sendPasswordResetEmail } from "firebase/auth";

export const Route = createFileRoute("/_authenticated/platform/users")({ component: PlatformUsersPage });

type Tab = "platform" | "company" | "mobile_control" | "pending" | "suspended" | "disabled";

function useProfiles(accountType: string | null) {
  return useQuery({
    queryKey: ["accessProfiles", accountType ?? "all"],
    queryFn: async (): Promise<AccessProfile[]> => {
      const col = collection(firestore(), "accessProfiles");
      const q = accountType
        ? query(col, where("accountType", "==", accountType))
        : query(col, orderBy("email"));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<AccessProfile, "uid">) }));
    },
  });
}

function PlatformUsersPage() {
  const { role } = useAuth();
  const isSuper = role === "platform_super_admin";
  const [tab, setTab] = useState<Tab>("platform");
  const [q, setQ] = useState("");

  return (
    <ModuleShell
      title="Platform Users"
      description="Firebase-backed access profiles. Create Firebase Auth users in the Firebase Console, then activate their access here."
    >
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription className="text-xs">
          Because this app runs on the Firebase Web SDK (no Admin SDK), Firebase user accounts must be created in the
          <strong> Firebase Console</strong>. Their <code>accessProfiles/{"{uid}"}</code> document — role, status, company scope — is managed here.
        </AlertDescription>
      </Alert>

      <div className="flex items-center gap-2">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search email, name, role…" className="pl-8" />
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="platform">Platform</TabsTrigger>
          <TabsTrigger value="company">Company</TabsTrigger>
          <TabsTrigger value="mobile_control">Mobile Control</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="suspended">Suspended</TabsTrigger>
          <TabsTrigger value="disabled">Disabled</TabsTrigger>
        </TabsList>

        {(["platform", "company", "mobile_control", "pending", "suspended", "disabled"] as Tab[]).map((t) => (
          <TabsContent key={t} value={t} className="mt-4">
            <UsersList tab={t} query={q} canEdit={isSuper} />
          </TabsContent>
        ))}
      </Tabs>
    </ModuleShell>
  );
}

function UsersList({ tab, query, canEdit }: { tab: Tab; query: string; canEdit: boolean }) {
  const filterAccountType =
    tab === "platform" || tab === "company" || tab === "mobile_control" ? tab : null;
  const { data, isLoading, error } = useProfiles(filterAccountType);

  const filtered = useMemo(() => {
    const rows = data ?? [];
    const byStatus =
      tab === "pending" ? rows.filter((r) => r.status === "pending")
      : tab === "suspended" ? rows.filter((r) => r.status === "suspended")
      : tab === "disabled" ? rows.filter((r) => r.status === "disabled")
      : rows;
    const q = query.trim().toLowerCase();
    return q
      ? byStatus.filter((r) =>
          [r.email, r.displayName, r.role].some((s) => (s ?? "").toLowerCase().includes(q)),
        )
      : byStatus;
  }, [data, tab, query]);

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (error) return <Alert variant="destructive"><AlertDescription>{(error as Error).message}</AlertDescription></Alert>;
  if (!filtered.length) return <p className="text-sm text-muted-foreground">No users match this view.</p>;

  return (
    <div className="grid gap-2">
      {filtered.map((p) => <UserRow key={p.uid} profile={p} canEdit={canEdit} />)}
    </div>
  );
}

function UserRow({ profile, canEdit }: { profile: AccessProfile; canEdit: boolean }) {
  const qc = useQueryClient();
  const { firebaseUser } = useAuth();
  const [busy, setBusy] = useState(false);

  const patchStatus = useMutation({
    mutationFn: async (status: AccessProfile["status"]) => {
      await updateDoc(doc(firestore(), "accessProfiles", profile.uid), {
        status,
        updatedAt: serverTimestamp(),
        updatedBy: firebaseUser?.uid ?? null,
      });
    },
    onSuccess: () => {
      toast.success("Profile updated");
      qc.invalidateQueries({ queryKey: ["accessProfiles"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const sendReset = async () => {
    if (profile.authProvider !== "password") { toast.info("This user signs in with Google."); return; }
    setBusy(true);
    try {
      await sendPasswordResetEmail(firebaseAuth(), profile.email);
      toast.success("Reset email sent (if the account exists).");
    } catch { toast.error("Could not send reset email."); }
    finally { setBusy(false); }
  };

  return (
    <Card>
      <CardContent className="p-3 flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium truncate">{profile.displayName || profile.email}</span>
            <Badge variant="outline" className="capitalize">{profile.accountType}</Badge>
            <Badge variant="outline">{profile.role}</Badge>
            <Badge variant={profile.status === "active" ? "default" : profile.status === "pending" ? "secondary" : "destructive"} className="capitalize">
              {profile.status}
            </Badge>
            <Badge variant="outline" className="text-xs">{profile.authProvider}</Badge>
          </div>
          <p className="truncate text-xs text-muted-foreground">{profile.email}</p>
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-1">
            {profile.status !== "active" && (
              <Button size="sm" variant="outline" onClick={() => patchStatus.mutate("active")}>
                <ShieldCheck className="mr-1 h-3 w-3" />Activate
              </Button>
            )}
            {profile.status !== "suspended" && (
              <Button size="sm" variant="outline" onClick={() => patchStatus.mutate("suspended")}>
                <ShieldOff className="mr-1 h-3 w-3" />Suspend
              </Button>
            )}
            {profile.status !== "disabled" && (
              <Button size="sm" variant="outline" onClick={() => patchStatus.mutate("disabled")}>
                <Ban className="mr-1 h-3 w-3" />Disable
              </Button>
            )}
            <Button size="sm" variant="outline" disabled={busy} onClick={sendReset}>
              <KeyRound className="mr-1 h-3 w-3" />Reset password
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
