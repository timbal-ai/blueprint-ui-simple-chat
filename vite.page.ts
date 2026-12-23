import { readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

/**
 * The page's language and title, from the project's settings: `index.html`
 * says `lang` and `<title>` once, and this writes the config's into it, so a
 * product changes its language and its name in `src/app/config.ts` and nowhere
 * else. The config is read as text: it is the app's module, not the build's.
 */
export function projectPage(root: string, title: string | undefined): Plugin {
  return {
    name: "project-page",
    transformIndexHtml(html) {
      const config = readFileSync(path.join(root, "src/app/config.ts"), "utf8");
      const locale = /^\s*locale:\s*"(\w+)"/m.exec(config)?.[1] ?? "en";
      const name = title || /name:\s*env\.VITE_APP_TITLE\s*\|\|\s*"([^"]+)"/.exec(config)?.[1] || "App";
      const safe = name.replace(/[<>&"]/g, "");
      return html.replace(/<html lang="[^"]*">/, `<html lang="${locale}">`).replace(/<title>[^<]*<\/title>/, `<title>${safe}</title>`);
    },
  };
}
