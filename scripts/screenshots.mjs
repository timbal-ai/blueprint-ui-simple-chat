#!/usr/bin/env node
/**
 * screenshots — shoot routes at 1920 (whole screens), 1280 and 375 px, light and dark, so a change
 * can be looked at before it ships.
 *
 *   bun run screenshots                          # boots vite on the stand-in data, shoots every product route, exits
 *   bun run screenshots -- --routes /,/chat      # a subset
 *   bun run screenshots -- --showcase            # also the house shelf, every house sample and the base shelf
 *   bun run screenshots -- --compositions         # just the live references in registry/compositions.md
 *   bun run screenshots -- --walk ./steps.mjs --out /tmp/shots  # /, then each shot() in a trusted local walk(page, shot)
 *   bun run screenshots -- --api                 # the real /api (VITE_API_PROXY_TARGET) instead of the stand-in
 *   bun run screenshots -- --preview             # serve the built dist/ instead of the dev server
 *   bun run screenshots -- --base http://localhost:5173   # against a server that is already up
 *   bun run screenshots -- --widths 1280 --themes light   # fewer variants
 *   bun run screenshots -- --docked              # also check each wide shot with the copilot docked
 *   bun run smoke                                # the same widths, light, no pictures: the smoke test
 *
 * Output: screenshots/<route>-<width>[-dark].png (git-ignored). The whole
 * scrolling page is in the picture, except in a walk (numbered frames at
 * viewport height in one continuous session per width and theme).
 * Console errors, page errors, a piece that
 * crashed, a map that did not draw and horizontal overflow are printed per shot, and the process exits
 * 1 if a page threw, logged an error, crashed, lost its map or overflowed: the page or a
 * frame of the shell that moves sideways, a house table (`TablePanel`) that
 * does at all, or another frame inside that does so without the fade or with
 * a bar (R13), or a piece that floats at the bottom of the sheet (the
 * copilot's pill, a list's pager) off the sheet's float line. A base component's console errors
 * are printed but do not fail: some of its samples show a failure on purpose.
 *
 * Playwright is a dev dependency. For a machine without Chrome:
 *   node node_modules/playwright/cli.js install chromium
 * Without the bundled Chromium it falls back to the installed Chrome.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { hoverCornerProblems } from "./checks/hover-corners.mjs";
import { alignmentProblems } from "./checks/alignment.mjs";
import { cluttered } from "./checks/clean.mjs";
import { mixedCorners } from "./checks/corners.mjs";
import { crowded } from "./checks/crowded.mjs";
import { clippedProblems } from "./checks/clipped.mjs";
import { squeezedFrames, wideFrames } from "./checks/docked.mjs";
import { mapOrigin } from "./checks/map-origin.mjs";
import { blankMaps } from "./checks/maps.mjs";
import { headerLineProblems } from "./checks/header-line.mjs";
import { hollowCards } from "./checks/hollow.mjs";
import { nestedCards } from "./checks/nested.mjs";
import { seamProblems, stretchedRows } from "./checks/seams.mjs";
import { floatLineProblems } from "./checks/sheet-foot.mjs";

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
};
const flag = (name) => args.includes(`--${name}`);

const smoke = flag("smoke");
const compositions = flag("compositions");
const showcase = flag("showcase") || compositions;
const OUT = resolve(option("out", "screenshots"));
/** A laptop and a phone; whole screens also on a large monitor, where what was composed for a laptop comes apart. */
const WIDE = 1920;
const WIDTHS = option("widths", `${WIDE},1280,375`).split(",").map(Number);
const THEMES = option("themes", smoke ? "light" : "light,dark").split(",");

// A walk can perform gestures. Keep it on an isolated stand-in and never
// mix earlier shots into a fresh review.
async function loadWalk() {
  if (!flag("walk")) return null;
  if (smoke || showcase || ["api", "base", "preview", "routes", "docked"].some(flag)) {
    throw new Error("--walk starts the local stand-in at /; use it on its own with --out.");
  }
  const file = option("walk");
  if (!file?.endsWith(".mjs") || !option("out") || existsSync(OUT)) throw new Error("Use --walk <steps.mjs> --out <new-directory>.");
  const { default: run } = await import(pathToFileURL(resolve(file)).href);
  if (typeof run !== "function") throw new Error("Export a default async function (page, shot) from the walk module.");
  return run;
}

/** Static routes of the product, read from the router. Parameterised routes need `--routes`. */
function productRoutes() {
  const source = readFileSync("src/App.tsx", "utf8");
  const paths = [...source.matchAll(/<Route\s+path="([^"*:]+)"/g)].map((match) => `/${match[1]}`);
  return ["/", ...new Set(paths)];
}

/**
 * The showcase: the house shelf and each house piece that runs from a sample
 * (`sample: true` in src/house/catalog.ts), the example starts and screens (the
 * static routes of src/gallery/gallery-routes.tsx), then the base's three shelves. One base component is `--routes /gallery/components/<slug>`.
 */
function showcaseRoutes() {
  const catalogue = readFileSync("src/house/catalog.ts", "utf8");
  // A row runs to the next slug: it may hold braces of its own (`compare`).
  const pieces = catalogue.split(/\bslug: "/).slice(1).filter((row) => /\bsample: true\b/.test(row)).map((row) => `/gallery/house/${row.slice(0, row.indexOf('"'))}`);
  const gallery = readFileSync("src/gallery/gallery-routes.tsx", "utf8");
  const screens = [...gallery.matchAll(/<Route\s+path="((?:screens|starts)\/[^"*:]+)"/g)].map((match) => `/gallery/${match[1]}`);
  return ["/gallery/house", ...pieces, ...screens, "/gallery/components"];
}

function compositionRoutes() {
  const text = readFileSync("registry/compositions.md", "utf8");
  const routes = [...text.matchAll(/`(\/gallery\/[\w/-]+)`/g)].map((match) => match[1]);
  if (!routes.length) throw new Error("No gallery references in registry/compositions.md");
  return [...new Set(routes)];
}

/**
 * Runs in the page. The page never moves sideways: neither the document nor
 * any frame of the shell scrolls left, however it is pushed. What may (a frame
 * wider than its column by nature) carries the fade the shell draws at its
 * edge (`data-scroll-fade`, src/shell/scroll-edges.ts) and no bar.
 */
function sidewaysProblems() {
  const errors = [];
  const shell = '[data-slot="stage"], [data-slot="stage-row"], [data-slot="page-column"], [data-slot="page-sheet"], [data-slot="page"], [data-page-scroll]';
  const frames = [document.scrollingElement, ...document.querySelectorAll(shell)];
  for (const frame of frames) {
    if (!frame) continue;
    const before = frame.scrollLeft;
    frame.scrollLeft = 64;
    const moved = frame.scrollLeft;
    frame.scrollLeft = before;
    const name = frame === document.scrollingElement ? "the page" : `[${[...frame.attributes].find((a) => a.name.startsWith("data-"))?.name ?? frame.tagName}]`;
    if (moved > 0) errors.push(`${name} moves sideways (${frame.scrollWidth - frame.clientWidth}px wider than it shows)`);
  }
  for (const el of document.body.getElementsByTagName("*")) {
    if (!(el instanceof HTMLElement) || el.scrollWidth - el.clientWidth <= 1) continue;
    const style = getComputedStyle(el);
    if (style.overflowX !== "auto" && style.overflowX !== "scroll") continue;
    if (frames.includes(el)) continue;
    const what = `${el.tagName.toLowerCase()}${el.dataset.slot ? `[data-slot=${el.dataset.slot}]` : ""}.${[...el.classList].slice(0, 4).join(".")}`;
    // A list of records is not wide by nature: on a fresh page (no column brought back) it fits, fade or not.
    // Unless its screen asked for every column (`sideways`), and then it draws its own bar, or the docked copilot covers
    // the end of it: it then fits the width it is held at (src/house/layout/held-width.ts).
    const held = el.hasAttribute("data-held") && el.scrollWidth <= parseFloat(el.style.getPropertyValue("--held-width")) + 1;
    if (el.parentElement?.classList.contains("house-table") && !el.hasAttribute("data-sideways") && !held) errors.push(`a TablePanel moves sideways (${el.scrollWidth - el.clientWidth}px): a list of records fits its frame`);
    if (!el.hasAttribute("data-scroll-fade")) errors.push(`${what} moves sideways without the fade at its edge`);
    const bar = el.offsetHeight - el.clientHeight - parseFloat(style.borderTopWidth) - parseFloat(style.borderBottomWidth);
    if (bar > 0) errors.push(`${what} draws a horizontal bar (${bar}px)`);
  }
  return errors;
}

const docked = flag("docked");
const walk = await loadWalk();
const ROUTES = walk ? ["/"] : option("routes")?.split(",") ??
  (compositions ? compositionRoutes() : [...productRoutes(), ...(showcase ? showcaseRoutes() : [])]);

let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {
  console.error("Missing Playwright dev dependency. Run bun install --frozen-lockfile.");
  process.exit(2);
}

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
  const env = { ...(showcase ? { VITE_SHOWCASE: "1" } : {}), ...(flag("api") ? {} : { VITE_DATA: "stand-in" }) };
  if (walk) env.VITE_SHOWCASE = "0";
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  const viteArgs = [resolve("node_modules/vite/bin/vite.js"), ...(flag("preview") ? ["preview"] : []), "--port", String(port), "--strictPort", "--host", "127.0.0.1"];
  const vite = spawn(process.execPath, viteArgs, { env: { ...process.env, ...env }, stdio: "ignore" });
  process.on("exit", () => vite.kill());
  process.on("SIGINT", () => process.exit(130));
  process.on("SIGTERM", () => process.exit(143));
  await waitFor(base, "vite");
}

if (!smoke) mkdirSync(OUT, { recursive: true });
// Software WebGL, so a map draws in a headless browser. Headless Chromium hides every scrollbar unless told not to: a bar the page would draw must show, in the picture and to the check.
const launch = { args: ["--enable-unsafe-swiftshader"], ignoreDefaultArgs: ["--hide-scrollbars"] };
const browser = await chromium.launch(launch).catch(() => chromium.launch({ ...launch, channel: "chrome" }));
const fileName = (route) => (route === "/" ? "home" : route.replace(/^\//, "").replace(/[/?=&]+/g, "-"));
let failed = false;

for (const route of ROUTES) {
  const piece = /^\/gallery\/(?:house|components)/.test(route);
  for (const width of WIDTHS) {
    if (piece && width === WIDE && !option("widths")) continue;
    for (const theme of THEMES) {
      const context = await browser.newContext({ viewport: { width, height: 800 }, deviceScaleFactor: 2 });
      await context.addInitScript((mode) => window.localStorage.setItem("timbal:theme", mode), theme);
      if (walk || compositions) {
        const origin = new URL(base).origin;
        const streets = mapOrigin(process.cwd());
        await context.route("**/*", (request) => {
          const url = new URL(request.request().url());
          // The in-browser stand-in handles /api/ before it reaches the network.
          return (url.origin === origin && !url.pathname.startsWith("/api/")) || url.origin === streets ? request.continue() : request.abort();
        });
      }
      const page = await context.newPage();
      const problems = [];
      const notes = [];
      // A catalogue demo shows error states on purpose (a failed request, a
      // refused call), and those log: printed, but not a failure.
      const logged = route.startsWith("/gallery/") && !route.startsWith("/gallery/house") ? notes : problems;
      page.on("console", (message) => {
        // A missing /api backend is the environment's problem, not the page's.
        if (message.type() === "error" && !/Failed to load resource/.test(message.text())) {
          logged.push(`console: ${message.text().slice(0, 300)}`);
        }
      });
      page.on("pageerror", (error) => problems.push(`pageerror: ${error.message.slice(0, 300)}`));
      // `load`, not `networkidle`: a page that keeps a request open (live updates) never goes idle.
      await page.goto(base + route, { waitUntil: "load" });
      // A lazy route shows its fallback (`data-pending`) until its code arrives.
      await page.waitForFunction(() => !document.querySelector("[data-pending]"), null, { timeout: 20_000 }).catch(() => problems.push("still loading after 20s"));
      await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(700);
      // Pages scroll inside the sheet: grow the window until the whole page is in the picture.
      const height = await page.evaluate(() => {
        const scroller = document.querySelector("[data-page-scroll]");
        if (!scroller) return document.documentElement.scrollHeight;
        return Math.ceil(scroller.scrollHeight + (window.innerHeight - scroller.clientHeight));
      });
      if (!walk && height > 800) {
        await page.setViewportSize({ width, height: Math.min(height, 6000) });
        await page.waitForTimeout(300);
      }
      if (await page.locator("[data-stack-crash], [data-stack-state=error]").count()) problems.push("a piece crashed or failed to load");
      // A map draws after the page has loaded: waited for, so it is in the picture, and missed if it never comes.
      await page.waitForFunction(() => !document.querySelector('.route-map-viewport[data-ready="false"]'), null, { timeout: 12_000 }).catch(() => {});
      problems.push(...(await page.evaluate(blankMaps)));
      const inspect = async (prefix = "") => {
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (overflow > 0) problems.push(`${prefix}horizontal overflow ${overflow}px`);
        const issues = [...(await page.evaluate(sidewaysProblems)), ...(await page.evaluate(floatLineProblems)), ...(await page.evaluate(headerLineProblems)), ...(await page.evaluate(clippedProblems)), ...(width >= 1024 ? await hoverCornerProblems(page) : []),
          ...(await page.evaluate(mixedCorners)),
          ...(piece ? [] : await page.evaluate(nestedCards)),
          // Whole screens only: a sample on the shelf can show a miniature or a clock column on its own edges.
          ...(width >= 1024 && !piece ? [...(await page.evaluate(alignmentProblems)), ...(await page.evaluate(hollowCards)), ...(await page.evaluate(seamProblems))] : []),
          ...(width >= WIDE && !piece ? await page.evaluate(stretchedRows) : [])];
        problems.push(...issues.map((issue) => prefix + issue));
      };
      await inspect();
      // From `lg` the rail's control is in the header only while the rail is folded: its line again, with it.
      if (width >= 1024) {
        await page.keyboard.press("Control+b");
        await page.waitForTimeout(450);
        problems.push(...(await page.evaluate(headerLineProblems)).map((issue) => `rail folded: ${issue}`));
        await page.keyboard.press("Control+b");
        await page.waitForTimeout(450);
      }
      // What makes the work hard to take in is a failure on a product's screen; on an example it is said.
      if (!piece) {
        const heavy = await page.evaluate(crowded);
        (/^\/gallery/.test(route) ? notes : problems).push(...heavy);
      }
      // Less is more: said, never a failure. Taking something out is a judgement.
      if (width >= 1024 && !/^\/gallery/.test(route)) for (const note of await page.evaluate(cluttered)) console.log(`  note  ${route}: ${note}`);
      // The copilot docked takes the page's room: the same checks again on what is left.
      if (docked && width >= 1024 && !route.startsWith("/chat")) {
        const closed = await page.evaluate(wideFrames);
        await page.keyboard.press("Control+j");
        await page.waitForTimeout(900);
        problems.push(...squeezedFrames(closed, await page.evaluate(wideFrames)));
        await inspect("docked: ");
      }
      const shot = async (name) => {
        const file = `${OUT}/${name}-${width}${theme === "dark" ? "-dark" : ""}.png`;
        if (!smoke) await page.screenshot({ path: file });
        console.log(smoke ? route : file);
      };
      if (walk) {
        let step = 1;
        await shot("01");
        await walk(page, async () => {
          const name = String(++step).padStart(2, "0");
          await inspect(`${name}: `);
          await shot(name);
        });
      } else await shot(fileName(route));
      for (const note of notes) console.log(`  (expected) ${note}`);
      for (const problem of problems) {
        failed = true;
        console.log(`  ${problem}`);
      }
      await context.close();
    }
  }
}

// Everything is said by now: a browser that does not close in time is no reason to wait for ever.
await Promise.race([browser.close(), new Promise((done) => setTimeout(done, 5000))]);
process.exit(failed ? 1 : 0);
