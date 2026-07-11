/**
 * Client-side environment validation.
 * Only VITE_* variables are exposed to the browser bundle.
 */
const REQUIRED = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_STORAGE_BUCKET",
  "VITE_FIREBASE_MESSAGING_SENDER_ID",
  "VITE_FIREBASE_APP_ID",
] as const;

type Key = (typeof REQUIRED)[number];

function read(k: Key): string {
  const v = (import.meta.env as Record<string, string | undefined>)[k];
  return typeof v === "string" ? v : "";
}

export const clientEnv = {
  firebase: {
    apiKey: read("VITE_FIREBASE_API_KEY"),
    authDomain: read("VITE_FIREBASE_AUTH_DOMAIN"),
    projectId: read("VITE_FIREBASE_PROJECT_ID"),
    storageBucket: read("VITE_FIREBASE_STORAGE_BUCKET"),
    messagingSenderId: read("VITE_FIREBASE_MESSAGING_SENDER_ID"),
    appId: read("VITE_FIREBASE_APP_ID"),
  },
};

export function clientEnvMissing(): string[] {
  return REQUIRED.filter((k) => !read(k));
}
