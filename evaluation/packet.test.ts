// File contracts only. No brief selection, product, browser or reviewer.
import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("a walk refuses a real API or a supplied server before loading any steps", () => {
  for (const flag of ["--api", "--base", "--preview"]) {
    const run = spawnSync("node", ["scripts/screenshots.mjs", "--walk", "unused.mjs", flag], { encoding: "utf8" });
    expect(run.status).not.toBe(0);
    expect(run.stderr).toContain("local stand-in");
  }
});

test("a packet pairs the same moments and rejects missing variants and extra material", () => {
  const dir = mkdtempSync(join(tmpdir(), "packet-"));
  const file = (name: string) => writeFileSync(join(dir, name), "");
  const gallery = () => spawnSync("node", ["evaluation/gallery.mjs", dir], { encoding: "utf8" });
  try {
    file("brief.md");
    file("review.md");
    for (const pass of ["A", "B"]) {
      mkdirSync(join(dir, pass));
      for (const name of ["1280", "375", "1280-dark"]) file(`${pass}/01-${name}.png`);
      expect(gallery().stderr).toContain(`Missing ${pass}/01-375-dark.png`);
      file(`${pass}/01-375-dark.png`);
      expect(gallery().status).toBe(0);
    }
    const index = readFileSync(join(dir, "index.html"), "utf8");
    expect(index).toContain('src="A/01-1280.png"');
    expect(index).toContain('src="B/01-1280.png"');
    file("B/notes.md");
    expect(gallery().status).not.toBe(0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
