/**
 * Accept a company invitation atomically.
 *
 * Firestore layout expected:
 *   companyInvitations/{invitationId} = {
 *     email, companyId, role, branchIds[], allowedModules[], permissions[],
 *     status: 'pending' | 'accepted' | 'revoked', createdAt, ...
 *   }
 *
 * On accept we write, in a single writeBatch:
 *   - accessProfiles/{uid}     (created, authProvider: 'google.com')
 *   - companyInvitations/{id}  (status='accepted', acceptedByUid, acceptedAt)
 *
 * Firestore rules enforce that only platform admins can mutate
 * companyInvitations, so this helper is intended to be called from an
 * authenticated platform-admin context OR from a rules profile that
 * grants the caller write on their own accessProfile via invitation flow.
 * If you need self-service acceptance by the invitee, expose it through
 * a callable/server function that runs with elevated privileges.
 */
import { doc, getDoc, serverTimestamp, writeBatch } from "firebase/firestore";
import type { User } from "firebase/auth";
import { firestore } from "@/lib/firebase/client";

export interface CompanyInvitation {
  email: string;
  companyId: string;
  role: string;
  branchIds?: string[];
  allowedModules?: string[];
  permissions?: string[];
  status: "pending" | "accepted" | "revoked";
  expiresAt?: { toMillis: () => number } | null;
}

export async function acceptCompanyInvitation(user: User, invitationId: string): Promise<void> {
  const invRef = doc(firestore(), "companyInvitations", invitationId);
  const invSnap = await getDoc(invRef);
  if (!invSnap.exists()) throw new Error("INVITATION_NOT_FOUND");
  const inv = invSnap.data() as CompanyInvitation;
  if (inv.status !== "pending") throw new Error("INVITATION_NOT_PENDING");
  if (inv.email.toLowerCase() !== (user.email ?? "").toLowerCase()) {
    throw new Error("INVITATION_EMAIL_MISMATCH");
  }
  if (inv.expiresAt && inv.expiresAt.toMillis() <= Date.now()) {
    throw new Error("INVITATION_EXPIRED");
  }

  const batch = writeBatch(firestore());
  batch.set(doc(firestore(), "accessProfiles", user.uid), {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName ?? user.email,
    photoURL: user.photoURL ?? null,
    accountType: "company",
    role: inv.role,
    status: "active",
    authProvider: "google.com",
    invitationId,
    companyIds: [inv.companyId],
    branchIds: inv.branchIds ?? [],
    defaultCompanyId: inv.companyId,
    allowedModules: inv.allowedModules ?? [],
    permissions: inv.permissions ?? [],
    createdAt: serverTimestamp(),
    createdBy: user.uid,
    updatedAt: serverTimestamp(),
    updatedBy: user.uid,
    acceptedAt: serverTimestamp(),
  });
  batch.update(invRef, {
    status: "accepted",
    acceptedBy: user.uid,
    acceptedAt: serverTimestamp(),
    updatedBy: user.uid,
    updatedAt: serverTimestamp(),
  });
  await batch.commit();
}
