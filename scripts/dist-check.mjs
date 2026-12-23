#!/usr/bin/env node
/**
 * dist-check: a product's build ships the product and nothing else. Runs at
 * the end of `bun run build`.
 *
 * Fails when `dist/` holds the gallery (the running
 * shelf), the stand-in and its sample data, a sample key
 * (`uis_live_…`), any other key-shaped string or a source map. A showcase build (`VITE_SHOWCASE=1`) and a
 * stand-in build (`VITE_DATA=stand-in`) carry theirs on purpose.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ASSETS = resolve(import.meta.dirname, "..", "dist", "assets");
if (!existsSync(ASSETS)) {
  console.error("dist-check: no dist/assets. Run it after `vite build`.");
  process.exit(1);
}

/** The shapes of real keys (OpenAI, Stripe, GitHub, Slack, AWS, PEM, a JWT), as in design-check's S3. */
const KEY_SHAPED =
  /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}|\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{10,}|\bgh[pousr]_[A-Za-z0-9]{30,}|\bxox[abpr]-[A-Za-z0-9-]{10,}|\bAKIA[0-9A-Z]{16}\b|-----BEGIN [A-Z ]*PRIVATE KEY-----|\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/;
const showcase = process.env.VITE_SHOWCASE === "1";
const standIn = process.env.VITE_DATA === "stand-in";
const files = readdirSync(ASSETS);
const problems = [];

for (const file of files) {
  if (file.endsWith(".map")) problems.push(`${file}: a source map. Production builds have none.`);
  if (!showcase && /^(gallery-routes|library-page|house-piece-page|house-shelf-page)-/.test(file)) problems.push(`${file}: the gallery. Only a showcase build carries it: gate its import on \`import.meta.env.VITE_SHOWCASE === "1"\`, not on a config field.`);
  if (!standIn && /^stand-in-/.test(file)) problems.push(`${file}: the stand-in. Only \`bun run dev:ui\` carries it: gate its import on \`import.meta.env.VITE_DATA === "stand-in"\`, not on a config field.`);
  if (!file.endsWith(".js") || showcase) continue;
  const code = readFileSync(join(ASSETS, file), "utf8");
  if (code.includes("uis_live_")) problems.push(`${file}: a sample key (\`uis_live_…\`), so a gallery sample reached the build.`);
  const key = KEY_SHAPED.exec(code);
  if (key) problems.push(`${file}: a key-shaped string (${key[0].slice(0, 8)}…). Every value in the bundle is public: a credential lives in the API (S3).`);
}

if (problems.length) {
  console.error(`dist-check: ${problems.length} problem${problems.length === 1 ? "" : "s"} in dist/assets:\n${problems.map((line) => `  ${line}`).join("\n")}`);
  process.exit(1);
}
console.log(`dist-check: ${files.length} files in dist/assets, none of them the gallery, the stand-in or a source map.`);
