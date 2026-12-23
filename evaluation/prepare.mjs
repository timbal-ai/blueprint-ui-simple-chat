// Coordinator only. Snapshot the working tree, including uncommitted blueprint
// changes, without sharing the original installation's writable build caches.
import { constants, copyFileSync, cpSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

const here = import.meta.dirname;
const briefs = join(here, "briefs");
const ids = readdirSync(briefs).filter((name) => name.endsWith(".md")).map((name) => name.slice(0, -3)).sort();
const [id, ...extra] = process.argv.slice(2);
if (!ids.includes(id) || extra.length) throw new Error(`Choose one: node evaluation/prepare.mjs ${ids.join("|")}`);

const run = mkdtempSync(join(tmpdir(), "blueprint-"));
const app = join(run, "app");
const review = join(run, "review");
mkdirSync(review);
copyFileSync(join(briefs, `${id}.md`), join(run, "brief.md"));
copyFileSync(join(run, "brief.md"), join(review, "brief.md"));
copyFileSync(join(here, "review.md"), join(review, "review.md"));

// Explicit inputs only: no Git history, env files, previous runs or evaluation material.
for (const file of [
  "AGENTS.md", "CLAUDE.md", ".claude/skills/blueprint-ui-design", "DESIGN.md", "README.md", "LICENSE",
  "package.json", "bun.lock", "index.html", "eslint.config.js", "vite.config.ts", "vite.page.ts", "vite.stacks.ts",
  "tsconfig.json", "tsconfig.app.json", "tsconfig.node.json", "tsconfig.stacks.json",
  "registry", "public", "src", "scripts", "tests", "node_modules",
]) {
  cpSync(join(here, "..", file), join(app, file), {
    recursive: true, mode: constants.COPYFILE_FICLONE, verbatimSymlinks: true,
    filter: (path) => !/^(?:\.git$|\.env|\.cache$|\.vite(?:$|-)|\.tmp$|\.nfs)/.test(basename(path)),
  });
}
// Only the local registry, never the developer's other MCP servers or their environment.
mkdirSync(join(app, ".cursor"));
writeFileSync(join(app, ".cursor/mcp.json"), JSON.stringify({
  mcpServers: { "blueprint-design": { command: "node", args: ["${workspaceFolder}/scripts/design-mcp.mjs"] } },
}, null, 2) + "\n");
console.log(run);
