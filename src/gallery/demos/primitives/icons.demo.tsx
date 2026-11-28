import type { Demo } from "@/gallery/demo";
import * as icons from "@/ui/icons";
import type { IconComponent } from "@/ui/icons";

const GLYPHS = Object.entries(icons)
  .filter(([name]) => /^[A-Z]/.test(name) && name !== "TimbalMark")
  .sort(([a], [b]) => a.localeCompare(b)) as [string, IconComponent][];

const demo: Demo = {
  title: "Icons",
  summary: `${GLYPHS.length} glyphs on one grid and one stroke, imported by name from ui/icons`,
  states: [
    {
      id: "all",
      label: "Every glyph, at 16px",
      render: () => (
        <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-4 lg:grid-cols-6">
          {GLYPHS.map(([name, Glyph]) => (
            <li key={name} className="flex h-8 min-w-0 items-center gap-2 text-ink-secondary">
              <Glyph className="size-4 shrink-0 text-ink" />
              <span className="truncate text-xs">{name}</span>
            </li>
          ))}
        </ul>
      ),
    },
  ],
};

export default demo;
