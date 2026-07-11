# SPM ECO — Firebase Setup Guide

## 0. ⚠️ IF A SERVICE-ACCOUNT KEY WAS EVER EXPOSED — ROTATE FIRST

Treat any private key that appeared in chat, screenshots, email, git history,
or uploaded JSON files as **permanently compromised**.

1. Firebase Console → Project Settings → **Service accounts** → **Manage service-account keys**.
2. **Delete** the exposed `private_key_id`.
3. **Generate a new private key** (JSON download).
4. Update `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`,
   `FIREBASE_ADMIN_PRIVATE_KEY` in the secret manager (keep the `\n` line
   breaks in the private-key value).
5. Redeploy. Run `bun run scan:secrets` to confirm no key material is in the repo.

Never commit `service-account*.json`, `*.pem`, `*.key`, or a real `.env`.
`.gitignore` already excludes these.

Complete these steps in order. Everything client-side works once the
`VITE_FIREBASE_*` values are set; server-side authorization additionally
requires `FIREBASE_ADMIN_*`.


The platform is configured against Firebase project **`spm-eco-management-platform`**.
If you're re-creating it:

1. Firebase Console → **Add project**
2. Skip Google Analytics (or enable — not required)
3. Add a **Web App** — copy the `firebaseConfig` object

## 2. Environment variables

### Client (public — safe in browser bundle)
Set these in `.env` (local dev) and in your hosting provider's environment
settings (production). They MUST be prefixed with `VITE_`:

```
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=spm-eco-management-platform.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=spm-eco-management-platform
VITE_FIREBASE_STORAGE_BUCKET=spm-eco-management-platform.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=55456983349
VITE_FIREBASE_APP_ID=1:55456983349:web:...
```

### Server (SECRET — never exposed to browser)
Set these as server-only secrets:

```
FIREBASE_ADMIN_PROJECT_ID=spm-eco-management-platform
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-...@spm-eco-management-platform.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n
```

The private key value must contain literal `\n` sequences (as in the
service-account JSON). The server transparently converts them to real newlines.

### Bootstrap (one-time)

```
PLATFORM_BOOTSTRAP_ENABLED=true
PLATFORM_BOOTSTRAP_SECRET=<long random string, e.g. openssl rand -hex 32>
```

**Set `PLATFORM_BOOTSTRAP_ENABLED=false` immediately after creating the first
super admin.** The endpoint returns 503 while disabled.

## 3. Enable providers in Firebase Console

Authentication → **Sign-in method**:

- Enable **Email / Password**
- Enable **Google**
- Add your production + preview hostnames to **Authorized domains**

## 4. Create Firestore

Firestore Database → **Create database** → production mode → pick a region.

## 5. Publish Firestore rules and indexes

From this repo:

```sh
firebase deploy --only firestore:rules --project spm-eco-management-platform
firebase deploy --only firestore:indexes --project spm-eco-management-platform
```

(Or upload `firestore.rules` and `firestore.indexes.json` via the Firebase
Console → Firestore → Rules / Indexes.)

The default rule is **deny**. Only `accessProfiles`, `companyInvitations`,
`companies`, `branches`, `mobileAppSettings`, `mobileAppContent`, and
`auditLogs` are opened per the policies in `firestore.rules`.

## 6. Create the first Master Admin (bootstrap)

Bootstrap is a **one-time** action.

1. Firebase Console → Authentication → **Add user** — create with email +
   strong password (do NOT hardcode). Copy the resulting **UID**.
2. Ensure `PLATFORM_BOOTSTRAP_ENABLED=true` and `PLATFORM_BOOTSTRAP_SECRET` are
   set as server env vars.
3. Open `https://<your-domain>/setup/firebase-bootstrap` in a browser.
4. Fill in:
   - Bootstrap secret (matches `PLATFORM_BOOTSTRAP_SECRET`)
   - Firebase UID (from step 1)
   - Account type: `platform`
   - Role: `platform_super_admin`
5. Submit. This creates `accessProfiles/{uid}` and sets custom claims via the
   Admin surface.
6. **Set `PLATFORM_BOOTSTRAP_ENABLED=false`** and redeploy.
7. Sign in at `/platform/login`.

The same flow works for a Mobile App Control user (account type
`mobile_control`, role `mobile_app_admin`).

## 7. Invite a Company Operator (Google)

As a signed-in platform admin, POST to `/api/admin/invitations`:

```json
{
  "email": "operator@company.com",
  "displayName": "Jane Doe",
  "companyId": "<company-id>",
  "branchIds": ["<branch-id>"],
  "role": "parking_operator",
  "allowedModules": ["live_parking", "bookings", "anpr", "gates"],
  "expiresInDays": 14
}
```

Invitations are stored in `companyInvitations`. When the invited user visits
`/company/login` and signs in with Google using that exact email address, the
server automatically accepts the invitation, creates their `accessProfile`,
sets custom claims, and redirects them to their default company dashboard.

## 8. Verify

- **Platform login** — `/platform/login`, sign in with the super admin email.
  Should land on `/platform/dashboard`.
- **Mobile-control login** — `/platform/mobile-app/login`, sign in with a
  mobile-control user. Should land on `/platform/mobile-app`.
- **Company Google login** — `/company/login`, sign in with a Google account
  that has a valid pending invitation. Should land on the company dashboard.
- **Uninvited Google user** — signing in should immediately sign the user out
  with "not been invited" message.
- **Provider mismatch** — a Google-authenticated user hitting `/platform/login`
  is rejected; a password user hitting `/company/login` is rejected.

## 9. Production notes

- Never commit real values from `.env`, `service-account*.json`, or
  `firebase-admin*.json` (already in `.gitignore`).
- Never log `FIREBASE_ADMIN_PRIVATE_KEY`.
- The service-account key file is intentionally not stored anywhere in the
  repository — only the environment.
- **Rotate the service-account key** if it was ever pasted in chat, email,
  Slack, or any other insecure channel. Firebase Console → Project Settings →
  Service Accounts → Manage service-account keys.

## 10. What runs where

- **Client** (browser): `firebase` Web SDK for Auth (sign-in flows) and
  Firestore reads for the user's own profile.
- **Server** (Cloudflare Workers via Lovable hosting; also Vercel-compatible
  when using Node runtime): all authorization and admin surface. Uses `jose`
  for JWT verification (Google JWKS) + Firestore REST + Identity Toolkit REST
  — no `firebase-admin` package because it's Node-only and does not run on
  Workers.
