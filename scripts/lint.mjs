#!/usr/bin/env node
/**
 * lint: eslint, design:check and docs:check at once. Runs as `bun run lint`.
 *
 * They do not depend on each other. Each one's output is printed whole, in this
 * order, and any failure fails the lint. ESLint only reads again the files that
 * changed (`node_modules/.cache/eslint`).
 */
import { spawn } from "node:child_process";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const STEPS = [
  ["node_modules/eslint/bin/eslint.js", ".", "--cache", "--cache-location", "node_modules/.cache/eslint/"],
  ["scripts/design-check.mjs"],
  ["scripts/docs-check.mjs"],
];

const run = ([script, ...args]) =>
  new Promise((done) => {
    const child = spawn(process.execPath, [join(ROOT, script), ...args], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
    const output = [];
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (chunk) => output.push(chunk));
    child.on("error", (error) => done({ code: 1, output: `${script}: ${error.message}\n` }));
    child.on("close", (code) => done({ code: code ?? 1, output: Buffer.concat(output).toString() }));
  });

const results = await Promise.all(STEPS.map(run));
for (const { output } of results) process.stdout.write(output);
process.exit(results.some(({ code }) => code !== 0) ? 1 : 0);
