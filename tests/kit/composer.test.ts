import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { savedPreview } from "../../scripts/catalogue/preview.mjs";

const root = join(import.meta.dir, "../..");

test("the hosted contract works from a parent workspace without editor settings or a browser", () => {
  const project = mkdtempSync(join(tmpdir(), "hosted blueprint "));
  const ui = join(project, "ui");
  const check = () => spawnSync("node", ["ui/scripts/check-composer.mjs"], {
    cwd: project, encoding: "utf8", timeout: 15000, env: { PATH: process.env.PATH },
  });
  try {
    mkdirSync(ui);
    for (const path of [
      "package.json", "AGENTS.md", "DESIGN.md", ".claude/skills/blueprint-ui-design", "registry", "scripts",
      "src/stacks", "src/house", "src/chat", "src/gallery/house", "src/app/config.ts",
    ]) cpSync(join(root, path), join(ui, path), { recursive: true });
    symlinkSync(join(root, "node_modules"), join(ui, "node_modules"), "dir");
    mkdirSync(join(ui, "src/pages"));
    writeFileSync(join(ui, "src/App.tsx"), `import Start from "@/pages/start";
      export const routes = <><Route index element={<Navigate to="/today" />} /><Route path="today" element={<Start />} /></>;`);
    writeFileSync(join(ui, "src/pages/start.tsx"), "export default function Start() { return <main/>; }");
    const run = check();
    expect(run.status, run.stderr).toBe(0);
    expect(run.stdout).toContain("ui-v4 / timbal-house");
    expect(run.stdout).toContain("6 tools");
    const file = join(ui, "package.json");
    const pkg = JSON.parse(readFileSync(file, "utf8"));
    pkg.timbal.blueprint = "ui-v3";
    writeFileSync(file, JSON.stringify(pkg));
    expect(check().status).not.toBe(0);
    pkg.timbal.blueprint = "ui-v4";
    writeFileSync(file, JSON.stringify(pkg));
    rmSync(join(ui, "src/house/catalog.ts"));
    expect(check().stderr).toContain("Missing blueprint file: src/house/catalog.ts");
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
}, 30000);

test("a saved preview never renders, substitutes another theme or follows an alias outside the pack", async () => {
  const temp = mkdtempSync(join(tmpdir(), "blueprint-previews-"));
  const dir = join(temp, "samples");
  mkdirSync(dir);
  const pixel = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
  try {
    const name = "component-button-375-dark.png";
    writeFileSync(join(dir, name), pixel);
    const result = await savedPreview(dir, "component:button", 375, "dark");
    expect(result.source).toBe("saved");
    expect(result.image).toEqual(pixel);
    await expect(savedPreview(dir, "component:button", 375, "light")).rejects.toThrow("Saved: 375px dark. Ask for one of those.");
    writeFileSync(join(dir, name), "not an image");
    await expect(savedPreview(dir, "component:button", 375, "dark")).rejects.toThrow("Invalid saved PNG");
    writeFileSync(join(temp, "outside.png"), pixel);
    symlinkSync(join(temp, "outside.png"), join(dir, "component-button-375-light.png"));
    await expect(savedPreview(dir, "component:button", 375, "light")).rejects.toThrow("No saved preview");
    await expect(savedPreview(dir, "house:use-now")).rejects.toThrow("without a gallery sample");
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
