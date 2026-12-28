import { fork } from "node:child_process";
import { once } from "node:events";
import { constants, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { open } from "node:fs/promises";
import { isAbsolute, join, resolve } from "node:path";
import { mapOrigin } from "../checks/map-origin.mjs";
import { galleryPath, resolveEntry, root } from "./registry.mjs";

// Use the real gallery and skin. A separate process keeps Vite's logs and
// environment out of the stdio transport. No open port between tool calls.
async function serve() {
  const { createServer } = await import("vite");
  const { createServer: httpServer } = await import("node:http");
  const vite = await createServer({
    root, logLevel: "silent", envFile: false,
    server: { middlewareMode: true, hmr: false, open: false, proxy: {} },
  });
  const http = httpServer(vite.middlewares);
  process.on("disconnect", () => {
    http.close();
    void vite.close();
  });
  http.listen(0, "127.0.0.1", () => process.send(http.address().port));
}

/** A whole first screen (`registry/starts.md`), by the name of its file: `start:hotel`. */
const START = /^start:([a-z]+)$/;

function target(id, width, theme) {
  const start = START.exec(id)?.[1];
  if (start && existsSync(join(root, `src/gallery/starts/${start}-start.tsx`))) return { id, route: `/gallery/starts/${start}`, width, theme };
  const entry = resolveEntry(id);
  const route = galleryPath(entry);
  if (!route) throw new Error(`${entry.id} is a helper without a gallery sample. Use inspect for its contract.`);
  if (![375, 768, 1280].includes(width) || !["light", "dark"].includes(theme)) throw new Error("Choose 375, 768 or 1280 and light or dark.");
  return { id: entry.id, route, width, theme };
}

export function previewName({ id, width, theme }) {
  if (!/^(house|component|block|start):[a-z0-9-]+$/.test(id)) throw new Error("Invalid catalogue ID.");
  return `${id.replace(":", "-")}-${width}-${theme}.png`;
}

// A host may mount an immutable directory of product-independent samples.
// It is a launch option, never a model-provided path. Missing variants do
// not fall through to Chromium or a network request.
/** The sizes and themes a piece was saved in, so a miss says what to ask for instead. */
function savedVariants(directory, meta) {
  return [1280, 768, 375].flatMap((width) => ["light", "dark"].map((theme) => ({ ...meta, width, theme })))
    .filter((variant) => existsSync(join(directory, previewName(variant)))).map(({ width, theme }) => `${width}px ${theme}`);
}

export async function savedPreview(directory, id, width = 1280, theme = "light") {
  const meta = target(id, width, theme);
  if (!isAbsolute(directory)) throw new Error("Preview directory must be absolute.");
  const file = join(directory, previewName(meta));
  const handle = await open(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
    .catch(() => {
      const saved = savedVariants(directory, meta);
      throw new Error(`No saved preview for ${meta.id}, ${width}px ${theme}. ${saved.length ? `Saved: ${saved.join(", ")}. Ask for one of those.` : "Use inspect; visual review is pending."}`);
    });
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.size > 5 * 1024 * 1024) throw new Error("Expected a PNG file up to 5 MiB.");
    const image = await handle.readFile();
    if (image.length < 33 || image.toString("hex", 0, 16) !== "89504e470d0a1a0a0000000d49484452") {
      throw new Error("Invalid saved PNG header.");
    }
    return { ...meta, image, source: "saved" };
  } finally {
    await handle.close();
  }
}

export async function preview(id, width = 1280, theme = "light", signal) {
  const meta = target(id, width, theme);
  const { route } = meta;
  const { chromium } = await import("playwright");
  const timeout = AbortSignal.timeout(45000);
  const stop = signal ? AbortSignal.any([timeout, signal]) : timeout;
  stop.throwIfAborted();
  const child = fork(import.meta.filename, ["--serve"], {
    cwd: root, stdio: ["ignore", "ignore", "inherit", "ipc"], execArgv: [],
    env: { PATH: process.env.PATH, HOME: process.env.HOME, VITE_SHOWCASE: "1", VITE_DATA: "stand-in" },
  });
  let browser;
  const close = () => {
    child.kill();
    void browser?.close();
  };
  stop.addEventListener("abort", close, { once: true });
  process.once("exit", close);
  try {
    const port = await Promise.race([
      once(child, "message", { signal: stop }).then(([value]) => value),
      once(child, "exit").then(() => { throw new Error("Local gallery failed to start."); }),
    ]);
    if (!Number.isInteger(port)) throw new Error("Invalid local gallery address.");
    const origin = `http://127.0.0.1:${port}`;
    const streets = mapOrigin(root);
    const options = { args: ["--enable-unsafe-swiftshader"] };
    browser = await chromium.launch(options).catch(() => chromium.launch({ ...options, channel: "chrome" }))
      .catch(() => { throw new Error("Preview needs local Playwright Chromium or Chrome. No browser was installed."); });
    stop.throwIfAborted();
    const context = await browser.newContext({
      viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: "reduce", serviceWorkers: "block",
    });
    await context.addInitScript((mode) => window.localStorage.setItem("timbal:theme", mode), theme);
    await context.route("**/*", (request) => {
      const url = new URL(request.request().url());
      return (url.origin === origin && !url.pathname.startsWith("/api/")) || url.origin === streets ? request.continue() : request.abort();
    });
    const page = await context.newPage();
    await page.goto(origin + route, { waitUntil: "load", timeout: 20000 });
    const whole = START.test(meta.id);
    const frame = page.locator(whole ? '[data-slot="start-page"]' : `[data-stack-frame="${meta.id.split(":")[1]}"]:not([data-stack-state="loading"])`);
    await frame.waitFor({ state: "visible", timeout: 15000 });
    await frame.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForLoadState("networkidle", { timeout: 3500 }).catch(() => {});
    // The gallery module can be mounted while the lazy WebGL renderer is
    // still loading. Capture the map or its accessible fallback, never a skeleton.
    await frame.locator('.route-map-viewport[data-ready="false"]').waitFor({ state: "hidden", timeout: 12000 });
    if (!whole && await frame.getAttribute("data-stack-state") !== "ready" || await frame.locator("[data-stack-crash]").count()) {
      throw new Error(`The ${meta.id} sample failed to render. Inspect ${route} in the showcase.`);
    }
    // The page is an inner scroller. A locator screenshot alone clips the
    // bottom of tall blocks behind the sheet fade and the fixed copilot.
    const top = await frame.evaluate((element) => {
      element.closest("[data-page-scroll]")?.scrollTo(0, 0);
      return element.getBoundingClientRect().top;
    });
    for (let pass = 0; pass < 3; pass++) {
      const box = await frame.boundingBox();
      if (!box || box.height > 6000) throw new Error(`Inspect ${route} directly: frame missing or too tall.`);
      const height = Math.ceil(top + box.height + 160);
      if (height <= page.viewportSize().height) break;
      await page.setViewportSize({ width, height });
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    }
    const image = await (whole ? page : frame).screenshot({ animations: "disabled", timeout: 8000 });
    return { ...meta, image, source: "live" };
  } finally {
    stop.removeEventListener("abort", close);
    process.off("exit", close);
    child.kill();
    await browser?.close();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const [, , id, width, theme] = process.argv;
  if (id === "--serve" && process.send) await serve();
  else {
    if (!id) throw new Error("Usage: bun run design:preview <id> [375|768|1280] [light|dark]");
    const result = await preview(id, width ? Number(width) : undefined, theme);
    const dir = join(root, "screenshots", "registry");
    mkdirSync(dir, { recursive: true });
    const output = join(dir, previewName(result));
    writeFileSync(output, result.image);
    console.log(output);
  }
}
