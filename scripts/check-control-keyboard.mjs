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

/** One click that changes two things in a list keeps both in the address. */
async function list(page) {
  const search = (want) => page.waitForFunction((want) => location.search === want, want, { timeout: 8000 });
  await page.goto("/gallery/screens/orders");
  await page.getByRole("search").getByRole("combobox").click();
  await page.getByRole("option", { name: /^(Date|Fecha)/ }).click();
  await page.getByRole("option", { name: /^(This week|Esta semana|Aquesta setmana)/ }).click();
  await search("?at=week");
  await page.goto("/gallery/screens/orders?q=nothing-has-this-name&at=week");
  await page.getByRole("button", { name: /^(Clear filters|Quitar filtros|Treu els filtres)$/ }).click();
  await search("");
}

/** The fields of `tests/controls/form-fields.fixture.tsx`, typed in and opened in a dialog. */
async function fields(page) {
  page.setDefaultTimeout(8000);
  await page.route("**/src/main.tsx*", (route) => route.fulfill({ contentType: "text/javascript", body: 'import "/tests/controls/form-fields.fixture.tsx";' }));
  await page.goto("/");
  const price = page.getByLabel("Price");
  const stored = page.locator("#price");
  for (const [keys, shown, value] of [["20.50", "20,50", "20.5"], ["1.234", "1234,00", "1234"], ["12345.6", "12.345,60", "12345.6"], ["-5", "-5,00", "-5"], ["-", "", "null"]]) {
    await price.fill("");
    await price.pressSequentially(keys);
    await price.blur();
    assert.equal(await price.inputValue(), shown);
    assert.equal(await stored.textContent(), value);
  }
  await price.fill("");
  await price.pressSequentially("12345");
  await price.press("Backspace");
  await price.press("Backspace");
  assert.equal(await stored.textContent(), "123");
  await price.press("Home");
  await price.pressSequentially("-9");
  assert.equal(await stored.textContent(), "-9123");

  const dinars = page.getByLabel("Dinars");
  for (const [keys, shown, value] of [["0.129", "0,129", "0.129"], ["20.500", "20,500", "20.5"], ["1234", "1234,000", "1234"]]) {
    await dinars.fill("");
    await dinars.pressSequentially(keys);
    assert.equal(await page.locator("#dinars").textContent(), value);
    await dinars.blur();
    assert.equal(await dinars.inputValue(), shown);
    assert.equal(await page.locator("#dinars").textContent(), value);
  }

  // The figures, not the figures and their symbol, sit under the label, and none of them is cut.
  const total = page.getByLabel("Total");
  for (const keys of ["", "5", "-5", "2050", "-123456789012"]) {
    await total.fill(keys);
    const { off, cut } = await total.evaluate((field) => {
      const middle = ({ left, right }) => (left + right) / 2;
      const figures = field.previousElementSibling;
      const label = document.createRange();
      label.selectNodeContents(field.labels[0]);
      return { off: middle(figures.getBoundingClientRect()) - middle(label.getBoundingClientRect()), cut: figures.scrollWidth - figures.clientWidth };
    });
    assert.ok(Math.abs(off) <= 1, `"${keys}" is ${off}px off the middle`);
    assert.ok(cut <= 0, `"${keys}" is cut by ${cut}px`);
  }

  const note = page.getByLabel("Note");
  await page.getByRole("button", { name: "Open the native dialog" }).click();
  const height = await note.evaluate((field) => field.offsetHeight);
  assert.ok(height >= 60, `the text field opened ${height}px tall in a dialog`);
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Open the form" }).click();
  await page.getByRole("button", { name: /^Delivery/ }).click();
  const calendar = page.locator(".single-date-popup");
  const [popup, body] = await calendar.evaluate((popup) => [popup, popup.closest(".modal-body")].map((element) => {
    const { left, right, width } = element.getBoundingClientRect();
    return { left, right, width };
  }));
  assert.ok(popup.width >= 280, `the calendar is ${popup.width}px wide`);
  assert.ok(popup.left >= body.left && popup.right <= body.right, "the dialog cuts the calendar");
}

const run = { choices, table, modal, list, fields }[scenario];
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
