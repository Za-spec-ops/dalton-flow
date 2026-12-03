#!/usr/bin/env node
/**
 * Baut die statische Version von DALTON FLOW für GitHub Pages (oder jeden anderen Webspace).
 *
 *   npm run build:pages                       → Ergebnis in dist-pages/ (basePath /dalton-flow)
 *   PAGES_BASE_PATH="" npm run build:pages    → für eine eigene Domain ohne Unterpfad
 *
 * Vorgehen: Kopie des Projekts in .pages-build/, ohne Server-Teile (API, Lehrkraftbereich, Beitritt),
 * dann `next build` mit `output: "export"` und NEXT_PUBLIC_DALTON_MODE=local.
 * Die Serverversion im Repository bleibt unverändert.
 */
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const work = path.join(root, ".pages-build");
const outDir = path.join(root, "dist-pages");
const basePath = process.env.PAGES_BASE_PATH ?? "/dalton-flow";
if (basePath && !/^\/[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/.test(basePath)) {
  console.error(`Ungültiger PAGES_BASE_PATH: "${basePath}" (Beispiel: /dalton-flow oder leer)`);
  process.exit(1);
}

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
for (const f of ["src", "public", "tsconfig.json", "postcss.config.mjs", "package.json"]) {
  cpSync(path.join(root, f), path.join(work, f), { recursive: true });
}

// Server-Teile entfernen: Die statische Version hat kein Backend.
for (const p of ["src/app/api", "src/app/lehrkraft", "src/app/beitreten", "src/app/r", "src/instrumentation.ts"]) {
  rmSync(path.join(work, p), { recursive: true, force: true });
}

writeFileSync(
  path.join(work, "next.config.ts"),
  `import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  output: "export",
  basePath: ${JSON.stringify(basePath)},
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: { root: ${JSON.stringify(root)} },
  env: { NEXT_PUBLIC_DALTON_MODE: "local", NEXT_PUBLIC_BASE_PATH: ${JSON.stringify(basePath)} },
};
export default nextConfig;
`,
);

const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
const r = spawnSync(process.execPath, [nextBin, "build"], {
  cwd: work,
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_DALTON_MODE: "local", NEXT_PUBLIC_BASE_PATH: basePath, NEXT_TELEMETRY_DISABLED: "1" },
});
if (r.status !== 0) process.exit(r.status ?? 1);

rmSync(outDir, { recursive: true, force: true });
cpSync(path.join(work, "out"), outDir, { recursive: true });
// GitHub Pages: Jekyll würde den Ordner _next ignorieren
writeFileSync(path.join(outDir, ".nojekyll"), "");
if (!existsSync(path.join(outDir, "404.html"))) console.warn("Hinweis: keine 404.html erzeugt.");
console.log(`\nStatische Version fertig: ${path.relative(root, outDir)}/ (basePath "${basePath || "/"}")`);
