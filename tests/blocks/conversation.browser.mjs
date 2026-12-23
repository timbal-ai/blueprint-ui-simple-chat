// Start bun run dev:ui --host 127.0.0.1 --port 5252, then node tests/blocks/conversation.browser.mjs
import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = "http://127.0.0.1:5252";
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));
try {
  for (const width of [375, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    page.setDefaultTimeout(10000);
    await page.addInitScript(() => {
      // No real microphone, account, or transcription service.
      window.released = 0;
      navigator.mediaDevices.getUserMedia = async () => ({ getTracks: () => [{ stop: () => window.released++ }] });
      window.MediaRecorder = class {
        mimeType = "audio/webm";
        start() { this.state = "recording"; }
        stop() {
          this.state = "inactive";
          this.ondataavailable({ data: new Blob(["audio"]) });
          this.onstop?.();
        }
      };
    });
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin || url.pathname.startsWith("/api/")) return route.abort();
      if (url.pathname === "/src/main.tsx") {
        return route.fulfill({ contentType: "text/javascript", body: 'import "/tests/blocks/conversation.fixture.tsx";' });
      }
      return route.continue();
    });
    await page.goto(origin);
    const text = page.locator("textarea").first();
    const send = page.locator("[data-slot=prompt-send]").first();
    const sent = page.locator("#sent");
    await text.fill("First");
    await text.dispatchEvent("keydown", { key: "Enter", isComposing: true, bubbles: true });
    assert.equal(await sent.textContent(), "");
    await text.press("Shift+Enter");
    await text.pressSequentially("Second");
    assert.equal(await text.inputValue(), "First\nSecond");
    await text.press("Enter");
    assert.equal(await sent.textContent(), "First\nSecond");
    assert.equal(await text.inputValue(), "");
    assert.equal(await send.getAttribute("type"), "button");
    const tool = page.getByRole("button", { name: /Inspect/ });
    await tool.press("Space");
    assert.equal(await tool.getAttribute("aria-expanded"), "true");
    assert.equal(await page.locator("dd").first().textContent(), "<em>Input</em>");
    assert.equal(await page.locator("dd em").count(), 0);
    await text.fill("New draft");
    await text.press("Enter");
    assert.equal(await sent.textContent(), "First\nSecond");
    await send.press("Enter");
    assert.equal(await send.getAttribute("type"), "submit");
    assert.equal(await tool.getAttribute("aria-expanded"), "true");
    assert.equal(await page.locator("dd").last().textContent(), "Done");
    const picker = page.locator("input[type=file]").first();
    await picker.setInputFiles({ name: "empty.txt", mimeType: "text/plain", buffer: Buffer.alloc(0) });
    await text.press("Enter");
    assert.equal(await text.inputValue(), "New draft");
    await page.locator("li button").first().click();
    await text.fill("");
    await picker.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") });
    await send.click();
    assert.equal(await sent.textContent(), "|notes.txt");
    await send.click();
    await text.fill("line\n".repeat(30));
    assert.equal((await text.boundingBox()).height, 168);
    await text.fill("");
    assert.equal((await text.boundingBox()).height, 52);
    for (const type of ["drop", "paste"]) {
      await text.evaluate((element, kind) => {
        const data = new DataTransfer();
        data.items.add(new File(["note"], "paste.txt", { type: "text/plain" }));
        element.dispatchEvent(kind === "drop"
          ? new DragEvent(kind, { bubbles: true, dataTransfer: data })
          : new ClipboardEvent(kind, { bubbles: true, clipboardData: data }));
      }, type);
      assert.equal(await page.locator("li").first().getByText("paste.txt").count(), 1);
      await page.locator("li button").first().click();
    }
    await page.getByRole("button", { name: /Here/ }).press("2");
    assert.equal(await page.locator("#answer").textContent(), "2");
    const mic = page.locator("#dictation [data-slot=prompt-mic]");
    await mic.click();
    await mic.press("Escape");
    assert.equal(await page.evaluate(() => window.released), 1);
    await mic.click();
    await mic.click();
    assert.equal(await page.locator("#dictation textarea").inputValue(), "Transcription");
    assert.equal(await page.evaluate(() => window.released), 2);
    assert.equal(await sent.textContent(), "|notes.txt");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    await page.close();
    console.log(`Conversation keyboard and file checks passed at ${width}px`);
  }
} finally {
  await browser.close();
}
