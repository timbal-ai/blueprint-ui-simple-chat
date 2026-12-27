import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const runner = fileURLToPath(new URL("../../scripts/check-control-keyboard.mjs", import.meta.url));

/** Keep Playwright and its Chrome subprocess in one Node process. In the
 * combined Bun suite, Chrome could exit while a pending command never settled. */
export function controlBrowser(scenario: "table" | "modal" | "choices" | "list" | "fields", baseURL: string, width: number, selectPage = "") {
  execFileSync("node", [runner, scenario, baseURL, String(width), selectPage], {
    timeout: scenario === "choices" ? 85000 : 55000,
    stdio: "inherit",
  });
}
