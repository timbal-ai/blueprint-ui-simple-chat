// Pair the same moments, widths and themes. No product paths or author notes
// in the packet, and no score: the reviewer opens the original PNGs.
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const dir = process.argv[2] && resolve(process.argv[2]);
if (!dir || !existsSync(join(dir, "brief.md")) || !existsSync(join(dir, "review.md"))) {
  throw new Error("Usage: node evaluation/gallery.mjs <run>/review");
}
const passes = existsSync(join(dir, "B")) ? ["A", "B"] : ["A"];
const variants = ["1280", "375", "1280-dark", "375-dark"];
const steps = new Set();
for (const pass of passes) {
  for (const file of readdirSync(join(dir, pass), { withFileTypes: true })) {
    const match = /^(\d+)-(?:1280|375)(?:-dark)?\.png$/.exec(file.name);
    if (!file.isFile() || !match) throw new Error(`Expected only numbered screenshots in ${pass}/`);
    steps.add(match[1]);
  }
}
if (!steps.has("01")) throw new Error("Missing first viewport (01)");

const rows = [...steps].sort().flatMap((step) => variants.map((variant) => {
  const [width, dark] = variant.split("-");
  const label = `${step} · ${width} · ${dark ? "oscuro" : "claro"}`;
  const pictures = passes.map((pass) => {
    const path = `${pass}/${step}-${variant}.png`;
    if (!existsSync(join(dir, path))) throw new Error(`Missing ${path}`);
    return `<figure><figcaption>${pass}</figcaption><a href="${path}"><img src="${path}" alt="${pass} · ${label}" width="${width}"></a></figure>`;
  });
  return `<h2>${label}</h2><section>${pictures.join("")}</section>`;
}));
writeFileSync(join(dir, "index.html"), `<!doctype html><html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Capturas</title><style>
body{font:1rem system-ui;margin:1rem;color-scheme:light dark;background:Canvas;color:CanvasText}
section{display:grid;grid-template-columns:repeat(${passes.length},minmax(0,1fr));gap:1rem}
figure{margin:0}img{max-width:100%;height:auto}figcaption{margin-bottom:.5rem}
</style><body>${rows.join("\n")}</body></html>`);
