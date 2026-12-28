#!/usr/bin/env node
// Development / CI self-test, never a host-side discovery command. A host can
// identify a project by reading package.json without executing project code.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const read = (file) => readFileSync(join(root, file), "utf8");
const { timbal, scripts } = JSON.parse(read("package.json"));
assert.equal(timbal?.blueprint, "ui-v4");
assert.equal(timbal.designSystem, "timbal-house");
assert.deepEqual(timbal.composer, {
  schemaVersion: 1,
  guide: "registry/composer.md",
  skill: ".claude/skills/blueprint-ui-design/SKILL.md",
  registry: "registry/INDEX.md",
  mcp: { name: "blueprint-design", entry: "scripts/design-mcp.mjs" },
});
const { guide, skill, registry, mcp } = timbal.composer;
for (const file of [
  guide, skill, registry, mcp.entry, "AGENTS.md", "DESIGN.md", "registry/screens.md", "registry/mcp.md",
  "registry/design.md", "src/house/catalog.ts", "src/stacks/catalog.ts", "src/app/config.ts",
]) {
  assert.ok(statSync(join(root, file), { throwIfNoEntry: false })?.isFile(), `Missing blueprint file: ${file}`);
}
for (const name of ["ux:find", "stacks:find", "stacks:show", "design:compose", "design:direction", "design:review", "lint", "build", "test"]) {
  assert.ok(scripts[name], `Missing script: ${name}`);
}
assert.equal(scripts["design:mcp"], `node ${mcp.entry}`);
if (existsSync(join(root, ".cursor/mcp.json"))) {
  // Check only this entry. Never forward the user's other servers or environment.
  const config = JSON.parse(read(".cursor/mcp.json")).mcpServers?.[mcp.name];
  assert.equal(config?.command, "node");
  assert.deepEqual(config.args, ["${workspaceFolder}/" + mcp.entry]);
}
const probe = execFileSync(process.execPath, [join(root, "scripts/check-design-mcp.mjs"), "--no-browser"], {
  cwd: dirname(root), encoding: "utf8", timeout: 30000,
});
assert.match(probe, /7 tools; stdio and validation passed/);
console.log(`${timbal.blueprint} / ${timbal.designSystem} · ${mcp.name} · profile ${timbal.composer.schemaVersion}`);
console.log(probe.trim());
