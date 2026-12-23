import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("a checkout without node_modules can check, switch language and switch back without drift", () => {
  const dir = mkdtempSync(join(tmpdir(), "stacks-offline-"));
  const read = (path: string) => readFileSync(join(dir, path), "utf8");
  const config = (locale: string, currency: string) =>
    writeFileSync(join(dir, "src/app/config.ts"), `export const config = {\n  locale: "${locale}",\n  currency: "${currency}",\n};\n`);
  const sync = (flag: "--check" | "--write", status = 0) => {
    const run = spawnSync("node", ["scripts/stacks-sync.mjs", ...(flag === "--check" ? [flag] : [])], { cwd: dir, env: { PATH: process.env.PATH }, encoding: "utf8" });
    expect(run.status, run.stderr).toBe(status);
    return run.stdout + run.stderr;
  };
  try {
    for (const path of ["src/stacks", "scripts", "registry/stacks.md"]) {
      cpSync(join(import.meta.dir, "../..", path), join(dir, path), { recursive: true });
    }
    mkdirSync(join(dir, "src/app"));
    config("en", "USD");
    sync("--write");
    const original = read("src/stacks/snapshot.json");
    config("es", "EUR");
    expect(sync("--check", 1)).toContain("es/EUR");
    expect(read("src/stacks/snapshot.json")).toBe(original);
    expect(sync("--write")).toContain("es/EUR");
    expect(sync("--check")).toContain("es/EUR");
    expect(read("src/stacks/ui/approval-request.tsx")).toContain("Aprobar");
    expect(read("src/stacks/ui/approval-request.tsx")).toContain("Permitir siempre");
    expect(sync("--write")).toContain("(0 written)");
    config("en", "USD");
    sync("--write");
    sync("--check");
    expect(read("src/stacks/snapshot.json")).toBe(original);
    expect(existsSync(join(dir, "node_modules"))).toBe(false);

    // An unrelated changed source, not just a missing translation, must block both modes.
    const altered = join(dir, "src/stacks/ui/button.tsx");
    writeFileSync(altered, read("src/stacks/ui/button.tsx") + "\n");
    config("es", "EUR");
    expect(sync("--check", 1)).toContain("differ from the snapshot");
    expect(sync("--write", 1)).toContain("differ from the snapshot");
    expect(read("src/stacks/snapshot.json")).toBe(original);
    expect(read("src/stacks/ui/approval-request.tsx")).not.toContain("Permitir siempre");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}, 30000);
