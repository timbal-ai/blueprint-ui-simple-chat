import { createCn } from "cn/config";

/**
 * Class names merged the Tailwind way, told the theme's own type sizes
 * (`text-table`, `text-body`, `text-heading`, `text-title`): left untold, a size beside an
 * ink (`text-body text-ink`) is taken for a second colour and dropped.
 */
export const cn = createCn({ extend: { classGroups: { "font-size": [{ text: ["table", "body", "heading", "title", "figure", "display"] }] } } });
