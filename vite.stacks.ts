import { existsSync, readdirSync, readFileSync, statSync, utimesSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

/** The line in `src/index.css` this plugin replaces. Without the plugin it is a comment, and all of `src` is scanned. */
const MARKER = "/* stacks-sources */";

/**
 * Keeps the base components out of a product's stylesheet.
 *
 * Tailwind writes a rule for every class in every file it scans, and
 * `src/stacks` holds 900 files of them: scanned whole, the stylesheet of an
 * app that uses none of it goes from 44 kB to 117 kB (gzip). So, as
 * `src/index.css` goes by, this plugin says which of `src/stacks` to scan:
 *
 *   - a product build: only the base files the app's own code imports,
 *     and the ones those import in turn;
 *   - a showcase build (`VITE_SHOWCASE=1`), whose gallery runs every piece:
 *     all of it.
 *
 * Nothing is written to disk. In dev, when an import of a base component
 * is added or removed, the stylesheet's modified time is touched so Tailwind
 * reads its sources again: importing a component is all it takes to get its
 * styles.
 */
export function stacksSources(root: string, showcase: boolean): Plugin {
  const src = path.join(root, "src");
  const stacks = path.join(src, "stacks");
  const stylesheet = path.join(src, "index.css");
  // What a product never ships is not read for what it uses.
  const skipped = [stacks, path.join(src, "gallery"), path.join(src, "examples")];

  const walk = (dir: string, found: string[] = []): string[] => {
    for (const name of readdirSync(dir)) {
      const file = path.join(dir, name);
      if (skipped.includes(file)) continue;
      if (statSync(file).isDirectory()) walk(file, found);
      else if (/\.tsx?$/.test(name)) found.push(file);
    }
    return found;
  };

  /** The base files a file imports (`import … from`, `export … from`, `import()`): by alias from anywhere, by relative path from inside `src/stacks`. */
  const importsOf = (file: string): string[] => {
    const code = readFileSync(file, "utf8");
    const found: string[] = [];
    for (const match of code.matchAll(/(?:^\s*(?:import|export)\s+(?!type\s)[^;]*?from\s+|\bimport\s*\(\s*)["']([^"']+)["']/gm)) {
      const specifier = match[1];
      const base = specifier.startsWith("@/stacks/") ? path.join(src, specifier.slice(2)) : specifier.startsWith(".") && file.startsWith(stacks) ? path.resolve(path.dirname(file), specifier) : null;
      const target = base ? [`${base}.tsx`, `${base}.ts`].find((candidate) => existsSync(candidate)) : undefined;
      if (target) found.push(target);
    }
    return found;
  };

  /** The `@source` lines, with paths as `src/index.css` writes them. */
  const sources = (): string => {
    if (showcase) return "/* stacks-sources: a showcase build, all of src/stacks is scanned */";
    const used = new Set<string>();
    const queue = walk(src).flatMap(importsOf);
    for (let file = queue.pop(); file; file = queue.pop()) {
      if (used.has(file)) continue;
      used.add(file);
      queue.push(...importsOf(file));
    }
    const lines = [...used].sort().map((file) => `@source "./${path.relative(src, file).split(path.sep).join("/")}";`);
    return ['@source not "./stacks";', ...lines].join("\n");
  };

  let current = "";
  return {
    name: "stacks-sources",
    enforce: "pre",
    transform(code, id) {
      if (id.split("?")[0] !== stylesheet || !code.includes(MARKER)) return null;
      current = sources();
      return { code: code.replace(MARKER, current), map: null };
    },
    configureServer(server) {
      const changed = (file: string) => {
        if (showcase || !/\.tsx?$/.test(file) || !file.startsWith(src) || skipped.some((folder) => file.startsWith(folder))) return;
        if (sources() === current) return;
        // Tailwind reads a stylesheet's sources again only when the file is newer than its last build.
        const now = new Date();
        utimesSync(stylesheet, now, now);
      };
      server.watcher.on("add", changed).on("change", changed).on("unlink", changed);
    },
  };
}
