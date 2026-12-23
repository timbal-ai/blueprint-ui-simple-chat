// Run Playwright under Node, like smoke. Bun owns the test deadline but
// never shares its child-process handles with Chrome's automation pipe.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const [, , scenario, baseURL, width, selectPage] = process.argv;

async function table(page) {
  await page.goto("/gallery/house/table-panel");
  const table = page.getByRole("table", { name: "invoices" });
  const header = table.getByRole("columnheader", { name: "Invoice" });
  const selectAll = table.getByRole("checkbox", { name: selectPage });
  const boxes = table.locator("tbody").getByRole("checkbox");
  const press = (key) => page.keyboard.press(key);
  await selectAll.focus();
  await press("Tab");
  assert.equal(await header.getByRole("button").evaluate((button) => button === document.activeElement), true);
  assert.equal(await header.getAttribute("aria-sort"), "descending");
  await press("Enter");
  assert.equal(await header.getAttribute("aria-sort"), null);
  await press("Space");
  assert.equal(await header.getAttribute("aria-sort"), "ascending");
  await boxes.first().focus();
  await press("Space");
  assert.equal(await selectAll.getAttribute("aria-checked"), "mixed");
  await boxes.nth(3).click({ modifiers: ["Shift"] });
  assert.equal(await boxes.and(page.locator('[aria-checked="true"]')).count(), 4);
  await press("Escape");
  assert.equal(await selectAll.getAttribute("aria-checked"), "false");
  await selectAll.focus();
  await press("Enter");
  assert.equal(await selectAll.getAttribute("aria-checked"), "true");
  await press("Space");
  assert.equal(await selectAll.getAttribute("aria-checked"), "false");
}

async function modal(page) {
  page.setDefaultTimeout(8000);
  const press = (key) => page.keyboard.press(key);
  const focused = () => page.evaluate(() => document.activeElement?.getAttribute("aria-label") || document.activeElement?.textContent);
  const modal = page.getByRole("dialog").first();
  const overflow = () => page.evaluate(() => document.documentElement.style.overflow);

  await page.goto("/gallery/house/confirm-dialog");
  const initial = await overflow();
  await page.getByRole("button", { name: "Send 12 invoices" }).focus();
  await press("Enter");
  await modal.waitFor();
  assert.equal(await overflow(), "hidden");
  await press("Shift+Tab");
  assert.equal(await focused(), "Close");
  await press("Tab");
  assert.ok((await focused())?.includes("Due date"));
  await press("Enter");
  await page.getByRole("gridcell").first().waitFor();
  await press("Escape");
  await page.getByRole("gridcell").first().waitFor({ state: "hidden" });
  assert.equal(await modal.isVisible(), true);
  assert.ok((await focused())?.includes("Due date"));
  await press("Escape");
  await modal.waitFor({ state: "hidden" });
  assert.equal(await focused(), "Send 12 invoices");
  assert.equal(await overflow(), initial);

  await page.goto("/gallery/house/record-detail");
  const row = page.getByRole("button", { name: "PR-318", exact: true });
  await row.focus();
  await press("Enter");
  await modal.waitFor();
  await press("Tab");
  assert.equal(await focused(), "Next"); // Previous is disabled.
  await press("Shift+Tab");
  assert.ok((await focused())?.includes("Approve"));
  await press("Tab");
  assert.equal(await focused(), "Next");
  await press("ArrowDown");
  await modal.getByText("PR-317", { exact: true }).waitFor();
  await press("Escape");
  await modal.waitFor({ state: "hidden" });
  assert.equal(await row.evaluate((button) => button === document.activeElement), true);
  assert.equal(await overflow(), initial);
}

async function choices(page) {
  const press = (key) => page.keyboard.press(key);
  const focused = () => page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
  await page.goto("/gallery/house/amount-breakdown");
  const service = page.getByRole("combobox", { name: "Service", exact: true });
  await service.focus();
  await press("Enter");
  await press("s");
  await press("i");
  await press("Enter");
  assert.equal(await service.textContent(), "Site visit");
  await press("ArrowDown");
  await press("Home");
  await press("Escape");
  assert.equal(await focused(), "Service");
  assert.equal(await service.textContent(), "Site visit");
  await press("Tab");
  assert.equal(await service.evaluate((el) => el === document.activeElement), false);
  await page.goto("/gallery/house/page-state");
  const group = page.getByRole("radiogroup", { name: "State of the read" });
  await group.getByRole("radio", { name: "Ready" }).focus();
  await press("ArrowRight");
  assert.equal(await group.getByRole("radio", { checked: true }).textContent(), "Loading");
  await press("End");
  assert.equal(await group.getByRole("radio", { checked: true }).textContent(), "Ready");
  await page.goto("/gallery/house/panel");
  const trigger = page.getByRole("button", { name: "Choose a workshop" });
  await trigger.focus();
  await press("ArrowDown");
  await page.getByRole("combobox", { name: "Find a workshop" }).fill("char");
  await press("Enter");
  assert.equal(await focused(), "Choose a workshop");
  await page.locator("[data-stack-frame]").getByText("Charcoal", { exact: true }).waitFor();
  await press("Enter");
  await press("Escape");
  assert.equal(await focused(), "Choose a workshop");
  assert.equal(await trigger.getAttribute("aria-expanded"), "false");
}

const run = { choices, table, modal }[scenario];
assert.ok(run && baseURL && width);
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));
try {
  const context = await browser.newContext({
    baseURL, viewport: { width: Number(width), height: scenario === "choices" ? 850 : 812 }, reducedMotion: "reduce",
  });
  try {
    // Prevent a simultaneous source edit reloading the fixture during a key sequence.
    await context.routeWebSocket("**/*", () => {});
    await run(await context.newPage());
  } finally {
    await context.close();
  }
} finally {
  await browser.close();
}
