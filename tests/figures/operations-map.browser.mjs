// bun run dev:showcase, then node tests/figures/operations-map.browser.mjs [port] [--shots]
import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = `http://127.0.0.1:${Number(process.argv[2] ?? 5173)}`;
const options = { args: ["--enable-unsafe-swiftshader"] };
const browser = await chromium.launch(options).catch(() => chromium.launch({ ...options, channel: "chrome" }));

async function check(width, theme, fallback = false) {
  const phone = width === 375;
  const page = await browser.newPage({
    viewport: { width, height: 1160 }, colorScheme: theme, hasTouch: phone, reducedMotion: theme === "dark" ? "reduce" : "no-preference",
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(({ theme, fallback }) => {
    localStorage.setItem("timbal:theme", theme);
    if (fallback) {
      const context = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
        return kind.startsWith("webgl") ? null : context.call(this, kind, ...args);
      };
    }
  }, { theme, fallback });
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.origin === origin && !url.pathname.startsWith("/api/") ? route.continue() : route.abort();
  });
  page.setDefaultTimeout(12000);
  const board = page.locator('[data-slot="operations-map"]');
  const button = (name) => board.getByRole("button", { name, exact: typeof name === "string" });
  const shot = async (state) => {
    if (!process.argv.includes("--shots")) return;
    await page.waitForTimeout(theme === "dark" ? 240 : 720);
    await board.screenshot({ path: `screenshots/operations-${width}-${theme}-${state}.png` });
  };
  try {
    await page.goto(`${origin}/gallery/house/operations-map`, { timeout: 30000 });
    if (fallback) {
      await button("Retry").waitFor();
      await button(/Vehicles/).click();
      await board.locator(".ops-directory .ops-row").first().click();
      await button(/Inspect vehicle/).waitFor();
      await shot("fallback");
      return;
    }
    await board.locator('[data-ready="true"]').waitFor();
    assert.equal(await board.locator(".route-vehicle").count(), 3);
    assert.equal(await board.locator("canvas").count(), 1);
    assert.equal(await board.locator(".maplibregl-ctrl-scale").count(), 0);
    const credit = board.getByRole("link", { name: "© OpenStreetMap contributors" });
    assert.equal(await credit.getAttribute("href"), "https://www.openstreetmap.org/copyright");
    const viewport = await board.locator(".route-map-viewport").boundingBox();
    assert.ok((await credit.boundingBox()).y >= viewport.y + viewport.height);
    await shot("overview");
    if (phone) {
      await board.scrollIntoViewIfNeeded();
      const obscured = await board.locator(".ops-markers button").evaluateAll((buttons) => buttons.filter((button) => {
        const { x, y, width, height } = button.getBoundingClientRect();
        return !button.contains(document.elementFromPoint(x + width / 2, y + height / 2));
      }).map((button) => button.getAttribute("aria-label")));
      assert.deepEqual(obscured, []);
      await button("Avinguda Diagonal").tap();
      await board.locator(".ops-detail").getByText("Lane closed", { exact: true }).waitFor();
      await button("Close").tap();
      await button("Activity and alerts").tap();
    }
    await board.getByRole("radio", { name: "Alerts 3" }).click();
    await button(/Low tyre pressure/).click();
    await button(/Inspect vehicle/).waitFor();
    await shot("vehicle");
    await button(/Inspect vehicle/).click();
    await board.getByRole("radio", { name: "Tyres" }).click();
    await button("Inform").waitFor();
    await shot("tyres");
    const scrub = board.getByRole("slider", { name: "Replay movements" });
    await scrub.press("Home");
    await board.getByText("Replay", { exact: true }).waitFor();
    assert.equal(await button("Inform").count(), 0);
    assert.equal(await board.locator('[data-layer="incidents"]').count(), 0);
    const first = await board.locator(".route-vehicle").first().getAttribute("style");
    await button("Play history").click();
    await page.waitForFunction(() => Number(document.querySelector('.ops-board [role="slider"]').getAttribute("aria-valuenow")) > 8000);
    await button("Pause replay").click();
    assert.notEqual(await board.locator(".route-vehicle").first().getAttribute("style"), first);
    await button("Latest").click();
    await button("Inform").waitFor();
    await button("Close trip details").click();
    await button("Map layers").click();
    const layer = (name) => board.getByRole("switch", { name });
    await layer("Vehicles").click();
    assert.equal(await board.locator(".route-vehicle").count(), 0);
    await layer("Heatmap").click();
    await layer("Routes").click();
    await shot("density");
    await layer("Vehicles").click();
    await layer("Routes").click();
    await button("Search the map").click();
    const search = board.getByRole("searchbox");
    await search.fill("BCN-717");
    await search.press("Enter");
    await board.locator(".ops-detail").getByText("BCN-717").waitFor();
    await shot("asset");
    await button("Close").click();
    if (phone) await button("Overview").click();
    await button(/Zones/).click();
    await board.locator(".ops-directory .ops-row").first().click();
    await board.locator(".ops-detail").getByText("Poblenou", { exact: true }).waitFor();
    await shot("zone");
    assert.ok(await board.evaluate((el) => el.scrollWidth <= el.clientWidth));
    assert.deepEqual(errors, []);
    console.log(`${width} ${theme}: OK`);
  } catch (error) {
    console.error(width, theme, errors, await board.innerText({ timeout: 1500 }).catch(() => "no board"));
    await shot("error");
    throw error;
  } finally {
    await page.close();
  }
}
try {
  await Promise.all([check(1280, "light"), check(375, "dark")]);
  await Promise.all([check(1280, "dark"), check(375, "light"), check(375, "dark", true)]);
} finally {
  await browser.close();
}
