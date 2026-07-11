/**
 * Firebase Web SDK — single-instance client initialization.
 * Only initializes in the browser; SSR-safe.
 */
import { initializeApp, getApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
  type Auth,
} from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { clientEnv, clientEnvMissing } from "@/lib/env/client";

let _app: FirebaseApp | null = null;
let _auth: Auth | null = null;
let _firestore: Firestore | null = null;

function ensureApp(): FirebaseApp {
  if (_app) return _app;
  const missing = clientEnvMissing();
  if (missing.length) {
    throw new Error(
      `Firebase Web config missing: ${missing.join(", ")}. Add them to .env and restart.`,
    );
  }
  _app = getApps().length ? getApp() : initializeApp(clientEnv.firebase);
  return _app;
}

export function firebaseApp(): FirebaseApp {
  return ensureApp();
}

export function firebaseAuth(): Auth {
  if (_auth) return _auth;
  _auth = getAuth(ensureApp());
  return _auth;
}

export function firestore(): Firestore {
  if (_firestore) return _firestore;
  _firestore = getFirestore(ensureApp());
  return _firestore;
}

export async function configureAuthPersistence(rememberDevice: boolean): Promise<void> {
  if (typeof window === "undefined") return;
  await setPersistence(
    firebaseAuth(),
    rememberDevice ? browserLocalPersistence : browserSessionPersistence,
  );
}
