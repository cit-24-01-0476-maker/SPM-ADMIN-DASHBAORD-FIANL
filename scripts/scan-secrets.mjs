#!/usr/bin/env node
/**
 * Fail-the-build guard. Scans tracked source (excluding node_modules, dist,
 * .git, and lockfiles) for private-key blocks or service-account JSON
 * fragments. Never prints the offending value — only the file path.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const ROOT = process.cwd();
const IGNORE_DIRS = new Set([
  "node_modules", ".git", "dist", ".output", ".nitro", ".tanstack",
  ".wrangler", ".vinxi", "coverage", "build",
]);
const IGNORE_FILES = new Set([
  "scripts/scan-secrets.mjs",
  "package-lock.json", "bun.lock", "yarn.lock", "pnpm-lock.yaml",
]);
const SKIP_EXT = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".pdf", ".woff", ".woff2", ".ttf"]);

const PATTERNS = [
  // Real key blocks: header followed by a substantial run of base64 chars on subsequent lines.
  // Won't match "-----BEGIN PRIVATE KEY-----" appearing alone as a documentation/template token.
  { name: "PRIVATE_KEY_BLOCK", rx: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]{0,4}[A-Za-z0-9+/=]{64,}/ },
  { name: "SERVICE_ACCOUNT_JSON", rx: /"type"\s*:\s*"service_account"[\s\S]{0,200}"private_key"/ },
  { name: "PRIVATE_KEY_ID", rx: /"private_key_id"\s*:\s*"[a-f0-9]{20,}"/ },
];

const findings = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (IGNORE_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    const rel = full.slice(ROOT.length + 1);
    if (IGNORE_FILES.has(rel)) continue;
    let s;
    try { s = statSync(full); } catch { continue; }
    if (s.isDirectory()) { walk(full); continue; }
    if (!s.isFile()) continue;
    if (SKIP_EXT.has(extname(full))) continue;
    if (s.size > 2 * 1024 * 1024) continue;
    let content;
    try { content = readFileSync(full, "utf8"); } catch { continue; }
    for (const { name, rx } of PATTERNS) {
      if (rx.test(content)) findings.push({ file: rel, pattern: name });
    }
  }
}

walk(ROOT);

if (findings.length) {
  console.error("\n❌ Secret scan failed. Sensitive material found in tracked files:\n");
  for (const f of findings) {
    console.error(`  [${f.pattern}] ${f.file}`);
  }
  console.error(
    "\nRemove the material, rotate any exposed credential, and re-run.\n" +
    "Secrets must live only in environment variables, never in source.\n",
  );
  process.exit(1);
}

console.log("✅ Secret scan passed — no private key or service-account material in tracked files.");
