#!/usr/bin/env node
// The tests in the kit's other languages. A product in Spanish or Catalan starts by changing `locale`,
// so the tests must pass there too. Works on a throwaway copy: this checkout is never rewritten.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const copy = mkdtempSync(join(tmpdir(), "ui-locale-"));
const run = (command, args) => execFileSync(command, args, { cwd: copy, stdio: "inherit", env: { ...process.env, TZ: "UTC" } });

try {
  const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
  for (const file of files.split("\0").filter((name) => name && existsSync(join(root, name)))) {
    mkdirSync(dirname(join(copy, file)), { recursive: true });
    cpSync(join(root, file), join(copy, file));
  }
  symlinkSync(join(root, "node_modules"), join(copy, "node_modules"));

  const config = join(copy, "src/app/config.ts");
  const before = readFileSync(config, "utf8");
  const own = /locale: "(\w+)"/.exec(before)?.[1];
  if (!own) throw new Error("src/app/config.ts: no `locale` to change");
  const currencies = { en: "USD", es: "EUR", ca: "EUR" };
  for (const [locale, currency] of Object.entries(currencies).filter(([name]) => name !== own)) {
    writeFileSync(config, before.replace(`locale: "${own}"`, `locale: "${locale}"`).replace(/currency: "[A-Z]{3}"/, `currency: "${currency}"`));
    run(process.execPath, ["scripts/stacks-sync.mjs", "--offline"]);
    run("bun", ["test"]);
    console.log(`check-locale: the tests also pass in "${locale}" with ${currency}.`);
  }
} finally {
  rmSync(copy, { recursive: true, force: true });
}
