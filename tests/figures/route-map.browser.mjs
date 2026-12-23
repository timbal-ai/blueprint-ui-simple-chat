// With bun run dev:showcase running: node tests/figures/route-map.browser.mjs [local port]
import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = `http://127.0.0.1:${Number(process.argv[2] ?? 5173)}`;
const options = { args: ["--enable-unsafe-swiftshader"] };
const browser = await chromium.launch(options).catch(() => chromium.launch({ ...options, channel: "chrome" }));
try {
  for (const width of [1280, 375]) {
    const page = await browser.newPage({ viewport: { width, height: 1040 }, hasTouch: width === 375, reducedMotion: "no-preference" });
    page.setDefaultTimeout(15000);
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      return url.origin === origin && !url.pathname.startsWith("/api/") ? route.continue() : route.abort();
    });
    await page.goto(`${origin}/gallery/house/route-map`);
    const map = page.locator('.route-map-viewport[data-ready="true"]');
    const toolbar = map.locator(".route-toolbar");
    const rows = toolbar.locator(".route-trip-row");
    const detail = map.locator(".route-trip-card");
    await detail.waitFor();
    // Catch even a single React commit with both views mounted, before a waitFor can miss it.
    await map.evaluate((root) => {
      window.overlap = false;
      new MutationObserver(() => {
        const lists = root.querySelectorAll(".route-toolbar ul").length;
        if (lists > 1 || (lists && root.querySelector(".route-trip-card"))) window.overlap = true;
      }).observe(root, { childList: true, subtree: true });
    });
    await toolbar.locator(".route-picker").click();
    await rows.first().hover();
    const box = await toolbar.boundingBox();
    for (const row of await rows.all()) {
      const bounds = await row.boundingBox();
      assert.equal(bounds.x, box.x);
      assert.equal(bounds.width, box.width);
      assert.equal(await row.evaluate((el) => getComputedStyle(el, "::before").borderRadius), "0px");
    }
    await rows.first().click({ position: { x: 2, y: 30 } });
    await detail.getByText("CN-512078").waitFor();
    await toolbar.getByRole("button", { name: "Trip alerts" }).click();
    await rows.first().waitFor();
    await toolbar.getByRole("button", { name: "Search trips or locations" }).click();
    const search = toolbar.getByRole("searchbox");
    await search.fill("Marcus");
    await search.press("Enter");
    await detail.getByText("CN-784291").waitFor();
    assert.equal(await page.evaluate(() => window.overlap), false, `Overlapping trip views at ${width}px`);
    await detail.locator(".route-illustration").click();
    await detail.getByRole("radio", { name: "Tyres" }).click();
    await detail.locator(".route-driver").waitFor();
    await page.waitForFunction(() => {
      const panel = document.querySelector(".route-panel-content");
      return panel && panel.scrollHeight === panel.clientHeight && panel.scrollWidth === panel.clientWidth;
    });
    await page.close();
  }
} finally {
  await browser.close();
}
