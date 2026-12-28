/**
 * The blocks as pictures, one sheet per way a screen can be led (`registry/INDEX.md` §2), so a builder
 * without a browser still chooses with their eyes: `registry/look/<name>.jpg`.
 *
 *   bun run design:look            every sheet
 *   bun run design:look the-day    one of them
 *
 * The table in the index is the list: change it there, then run this. Samples only, never a product's data.
 */
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { preview } from "./preview.mjs";
import { root } from "./registry.mjs";

const index = readFileSync(join(root, "registry/INDEX.md"), "utf8");
/** The whole first screens of `registry/starts.md` §4. */
const starts = readdirSync(join(root, "src/gallery/starts")).filter((file) => file.endsWith("-start.tsx")).map((file) => `start:${file.slice(0, -"-start.tsx".length)}`);
/** `| What leads | [`the-day`](look/the-day.jpg) `block` `block` … |` */
const sheets = [{ title: "Nine first screens of nine trades: take one idea, never the page", name: "starts", blocks: starts, tall: 760 }, ...[...index.matchAll(/^\|\s*([^|]+?)\s*\|[^|\n]*\]\(look\/([\w-]+)\.jpg\)([^|\n]*)\|/gm)].map(([, title, name, rest]) => ({ title, name, blocks: [...rest.matchAll(/`([\w-]+)`/g)].map((match) => match[1]) }))];
const wanted = process.argv.slice(2);
const chosen = wanted.length ? sheets.filter((sheet) => wanted.includes(sheet.name)) : sheets;
if (!chosen.length) throw new Error(`No sheet called ${wanted.join(", ")}. There are: ${sheets.map((sheet) => sheet.name).join(", ") || "none (registry/INDEX.md §2)"}.`);

const { chromium } = await import("playwright");
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));
mkdirSync(join(root, "registry/look"), { recursive: true });
for (const { title, name, blocks, tall = 540 } of chosen) {
  const cells = [];
  for (const slug of blocks) {
    const { image } = await preview(slug.includes(":") ? slug : `block:${slug}`, 1280, "light");
    cells.push(`<figure><figcaption>${slug.replace(/^start:(.*)/, "$1-start.tsx")}</figcaption><div><img src="data:image/png;base64,${image.toString("base64")}"></div></figure>`);
  }
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  await page.setContent(`<style>
    body { margin: 0; padding: 28px; background: #ececee; font: 500 20px system-ui; color: #18181b }
    h1 { font-size: 26px; font-weight: 600; margin: 0 0 18px }
    main { display: grid; grid-template-columns: 1fr 1fr; gap: 22px }
    figure { margin: 0 } figcaption { margin: 0 0 8px }
    div { height: ${tall}px; overflow: hidden; border-radius: 12px; background: white } img { width: 100%; display: block }
  </style><h1>${title}</h1><main>${cells.join("")}</main>`, { waitUntil: "load" });
  const path = `registry/look/${name}.jpg`;
  await page.screenshot({ path: join(root, path), fullPage: true, type: "jpeg", quality: 72 });
  await page.close();
  console.log(`${path}  ${blocks.join(", ")}`);
}
await browser.close();
