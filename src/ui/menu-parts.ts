/**
 * The two parts every anchored list shares (dropdown menu, select), so they
 * cannot drift apart: the platform's menu panel and its row (timbal-platform
 * `src/design/tokens.css`, the `--timbal-menu-*` family).
 */

/** A 12px panel with 4px of padding whose edge and lift are one shadow, so it takes no border. */
export const menuPanel = "z-50 overflow-x-hidden overflow-y-auto rounded-xl bg-popover p-1 text-popover-foreground shadow-(--shadow-menu)";

/** The row every item shares: 28px, 6px inset, 8px cut, secondary ink. */
export const menuRow =
  "relative flex min-h-7 cursor-default items-center gap-1.5 rounded-md px-1.5 text-sm font-normal text-ink-secondary outline-hidden select-none focus:bg-menu-hover data-disabled:pointer-events-none data-disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5";
