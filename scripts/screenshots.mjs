#!/usr/bin/env node
/**
 * screenshots — shoot routes at 1280 and 375 px, light and dark, so a change
 * can be looked at before it ships.
 *
 *   bun run screenshots                          # boots vite, shoots every product route, exits
 *   bun run screenshots -- --routes /,/chat      # a subset
 *   bun run screenshots -- --fake                # also boots scripts/fake-api.mjs so chat has data
 *   bun run screenshots -- --showcase            # adds the examples and every catalogue demo
 *   bun run screenshots -- --preview             # serve the built dist/ instead of the dev server
 *   bun run screenshots -- --base http://localhost:5173   # against a server that is already up
 *   bun run screenshots -- --widths 1280 --themes light   # fewer variants
 *
 * Output: screenshots/<route>-<width>[-dark].png (git-ignored). The whole
 * scrolling page is in the picture. Console errors, page errors and
 * horizontal overflow are printed per shot, and the process exits 1 if a page
 * threw, logged an error or overflowed. A catalogue demo's console errors are
 * printed but do not fail: its error states are there on purpose.
 *
 * Needs Playwright, which is not a dependency of the app:
 *   bun add -d playwright && bunx playwright install chromium
 * Without the bundled Chromium it falls back to the installed Chrome.
 */
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:net";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
};
const flag = (name) => args.includes(`--${name}`);

const OUT = resolve(option("out", "screenshots"));
const WIDTHS = option("widths", "1280,375").split(",").map(Number);
const THEMES = option("themes", "light,dark").split(",");
const showcase = flag("showcase");
const FAKE_API_PORT = 5301;

/** Static routes of the product, read from the router. Parameterised routes need `--routes`. */
function productRoutes() {
  const source = readFileSync("src/App.tsx", "utf8");
  const paths = [...source.matchAll(/<Route\s+path="([^"*:]+)"/g)].map((match) => `/${match[1]}`);
  return ["/", ...new Set(paths)];
}

/** The examples and one page per catalogue demo (every state stacked). */
function showcaseRoutes() {
  const examples = [...readFileSync("src/examples/example-routes.tsx", "utf8").matchAll(/<Route\s+path="([^"*:]+)"/g)].map(
    (match) => `/examples/${match[1]}`,
  );
  const demos = readdirSync("src/gallery/demos", { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((layer) =>
      readdirSync(`src/gallery/demos/${layer.name}`)
        .filter((file) => file.endsWith(".demo.tsx"))
        .map((file) => `/gallery/${layer.name}/${file.replace(/\.demo\.tsx$/, "")}`),
    );
  return [...examples, "/gallery", ...demos];
}

const ROUTES = option("routes")?.split(",") ?? [...productRoutes(), ...(showcase ? showcaseRoutes() : [])];

let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {
  console.error("playwright is not installed: bun add -d playwright && bunx playwright install chromium");
  process.exit(2);
}

const children = [];
const start = (command, commandArgs, env) => {
  const child = spawn(command, commandArgs, { env: { ...process.env, ...env }, stdio: "ignore", detached: true });
  children.push(child);
  return child;
};
const stopAll = () => {
  for (const child of children) {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      // already gone
    }
  }
};
process.on("exit", stopAll);
process.on("SIGINT", () => process.exit(130));
process.on("SIGTERM", () => process.exit(143));

const freePort = () =>
  new Promise((done, fail) => {
    const probe = createServer();
    probe.once("error", fail);
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => done(port));
    });
  });

async function waitFor(url, what) {
  for (let attempt = 0; attempt < 240; attempt += 1) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // not up yet
    }
    await new Promise((done) => setTimeout(done, 250));
  }
  console.error(`${what} did not start at ${url}`);
  process.exit(1);
}

let base = option("base", "");
if (!base) {
  const env = { ...(showcase ? { VITE_SHOWCASE: "1" } : {}) };
  if (flag("fake")) {
    start("node", ["scripts/fake-api.mjs"], { FAKE_API_PORT: String(FAKE_API_PORT) });
    env.VITE_API_PROXY_TARGET = `http://localhost:${FAKE_API_PORT}`;
  }
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  const viteArgs = flag("preview") ? ["vite", "preview"] : ["vite"];
  start("npx", [...viteArgs, "--port", String(port), "--strictPort", "--host", "127.0.0.1"], env);
  await waitFor(base, "vite");
}

mkdirSync(OUT, { recursive: true });
// Software WebGL, so a map draws in a headless browser.
const launch = { args: ["--enable-unsafe-swiftshader"] };
const browser = await chromium.launch(launch).catch(() => chromium.launch({ ...launch, channel: "chrome" }));
const fileName = (route) => (route === "/" ? "home" : route.replace(/^\//, "").replace(/[/?=&]+/g, "-"));
let failed = false;

for (const route of ROUTES) {
  for (const width of WIDTHS) {
    for (const theme of THEMES) {
      const context = await browser.newContext({ viewport: { width, height: 800 }, deviceScaleFactor: 2 });
      await context.addInitScript((mode) => window.localStorage.setItem("timbal:theme", mode), theme);
      const page = await context.newPage();
      const problems = [];
      const notes = [];
      // A catalogue demo shows error states on purpose (a failed request, a
      // refused call), and those log: printed, but not a failure.
      const logged = route.startsWith("/gallery/") ? notes : problems;
      page.on("console", (message) => {
        // A missing /api backend is the environment's problem, not the page's.
        if (message.type() === "error" && !/Failed to load resource/.test(message.text())) {
          logged.push(`console: ${message.text().slice(0, 300)}`);
        }
      });
      page.on("pageerror", (error) => problems.push(`pageerror: ${error.message.slice(0, 300)}`));
      await page.goto(base + route, { waitUntil: "networkidle" });
      // A lazy route shows its fallback (`data-pending`) until its code arrives.
      await page.waitForFunction(() => !document.querySelector("[data-pending]"), null, { timeout: 20_000 }).catch(() => problems.push("still loading after 20s"));
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(700);
      // Pages scroll inside the sheet: grow the window until the whole page is in the picture.
      const height = await page.evaluate(() => {
        const scroller = document.querySelector("[data-page-scroll]");
        if (!scroller) return document.documentElement.scrollHeight;
        return Math.ceil(scroller.scrollHeight + (window.innerHeight - scroller.clientHeight));
      });
      if (height > 800) {
        await page.setViewportSize({ width, height: Math.min(height, 6000) });
        await page.waitForTimeout(300);
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      const file = `${OUT}/${fileName(route)}-${width}${theme === "dark" ? "-dark" : ""}.png`;
      await page.screenshot({ path: file });
      console.log(`${file}${overflow > 0 ? `  !! horizontal overflow ${overflow}px` : ""}`);
      if (overflow > 0) failed = true;
      for (const note of notes) console.log(`  (expected) ${note}`);
      for (const problem of problems) {
        failed = true;
        console.log(`  ${problem}`);
      }
      await context.close();
    }
  }
}

await browser.close();
stopAll();
process.exit(failed ? 1 : 0);
