# SPM ECO Management Platform

Multi-tenant admin platform for parking companies: master admin, per-company dashboards, mobile app control center, and real-time parking operations.

## Architecture

- **Frontend:** React 19 + TanStack Start v1 (SSR) + Vite 7 + Tailwind v4 + shadcn/ui
- **Auth & Data:** Firebase Web SDK only — Firebase Authentication + Cloud Firestore
- **Authorization:** derived entirely from `accessProfiles/{uid}` documents. No Firebase Admin SDK, no service-account credentials at runtime, no custom claims, no Supabase Auth.
- **First-admin bootstrap:** client-side atomic `writeBatch` writing `accessProfiles/{uid}` + `setupLocks/firstAdmin`, gated by Firestore rules via `getAfter()`. Setup lock is permanently immutable.
- **Company invitations:** client-side atomic `writeBatch` updating `companyInvitations/{id}` to `accepted` and creating `accessProfiles/{uid}`. Invitee's Google email, `pending` status, and `expiresAt` are all enforced by the security rules.

## Portals

| Route | Purpose | Sign-in method |
|---|---|---|
| `/platform/login` | Master Admin portal | Email/password |
| `/platform/mobile-app/login` | Mobile App Control Center | Email/password |
| `/company/login` | Company dashboard | Google |
| `/setup/create-first-admin` | One-time first super-admin bootstrap | Email/password |

## Roles

- **Platform:** `platform_super_admin`, `platform_admin`, `platform_support`, `platform_analytics_viewer`
- **Mobile control:** `mobile_app_admin`, `mobile_content_editor`, `mobile_support`
- **Company:** `company_owner`, `company_admin`, `branch_manager`, `parking_operator`, `security_officer`, `finance_officer`, `report_viewer`

## Environment variables

Only public Firebase Web config is needed at runtime. No secrets in the repo. See `.env.example`:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

These are the standard Firebase Web SDK configuration values (safe to expose in client bundles; access is enforced by Firestore Security Rules).

## Local development

```bash
bun install
bun run dev       # http://localhost:8080
```

## Production build

```bash
bun run build
bun run preview
```

## Firebase configuration

Project: `spm-eco-management-platform`.

Manual one-time steps in the Firebase Console:

1. **Authentication → Sign-in method:** enable **Email/Password** and **Google**.
2. **Authentication → Settings → Authorized domains:** add the Lovable preview host and the production host.
3. **Firestore Database:** create in **production** mode.
4. Deploy the rules and indexes (see below).
5. Visit `/setup/create-first-admin` once, in the browser, signed in as the first email/password user. This creates `setupLocks/firstAdmin` atomically and cannot be repeated.

## Firestore rules & indexes deployment

Two options, both deploy only `firestore:rules,firestore:indexes` — never the Admin SDK.

**Option 1 — one-off from a terminal that has `firebase-tools` logged in:**

```bash
bun run firebase:deploy:firestore
# = firebase deploy --project spm-eco-management-platform --only firestore:rules,firestore:indexes
```

**Option 2 — GitHub Actions (recommended, automatic on every rule/index change):**

Workflow: [`.github/workflows/deploy-firestore.yml`](.github/workflows/deploy-firestore.yml).

Setup:

1. In the Firebase Console → **IAM & Admin → Service Accounts**, create a **new** service account with the roles **Cloud Datastore Owner** and **Service Account User**. Generate a JSON key.
2. In this GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**:
   - Name: `FIREBASE_DEPLOY_SERVICE_ACCOUNT`
   - Value: the full JSON key contents.
3. Trigger the workflow manually (Actions → **Deploy Firestore Rules & Indexes** → **Run workflow**) or push any change to `firestore.rules` / `firestore.indexes.json` / `firebase.json`.

The workflow writes the key to a runner-scoped temp file, deploys via `firebase-tools`, and removes the file afterward. The key is never printed to logs.

## Security notes

- Every `public.*` document collection is default-deny; access is granted only by explicit rules keyed off `accessProfiles/{uid}`.
- User self-service is limited to `displayName`, `photoURL`, `lastLoginAt`, `lastLoginProvider`, `updatedAt`, `updatedBy`. Users cannot change their own `accountType`, `role`, `status`, `authProvider`, `companyIds`, `branchIds`, `defaultCompanyId`, `permissions`, `allowedModules`, `createdBy`, or `createdAt`.
- Client-side deletion of `accessProfiles` is disallowed — use `status: "suspended"` / `"disabled"` instead.
- `auditLogs` is append-only; update and delete are denied.
- The setup lock `setupLocks/firstAdmin` cannot be updated or deleted by any client, including a platform super admin.
- Secrets (Firebase Admin keys, service accounts, tokens) are **never** committed. `.gitignore` blocks `.env*`, `*service-account*.json`, `firebase-admin*.json`, `*.pem`, `*.key`.

## Project structure

```
src/
  routes/                       # File-based routing (TanStack Router)
    __root.tsx
    index.tsx
    platform.login.tsx
    platform.mobile-app.login.tsx
    company.login.tsx
    setup.create-first-admin.tsx
    _authenticated/
      platform/…                # Master admin dashboards
      company/$companyId/…      # Per-tenant dashboards
  lib/
    firebase/client.ts          # Firebase Web SDK init
    auth/
      AuthProvider.tsx          # Reads accessProfiles/{uid}
      guards.ts                 # Role helpers
      accept-invitation.ts      # Atomic invitation batch
firestore.rules                 # Web-SDK-only security rules
firestore.indexes.json          # Compound indexes for real queries
firebase.json                   # Firebase CLI targets
.github/workflows/
  deploy-firestore.yml          # Auto-deploy rules & indexes
```
