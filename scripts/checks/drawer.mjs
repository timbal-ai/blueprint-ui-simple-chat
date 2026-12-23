/**
 * No drawer for a record (R7). A page's record, its detail and its edit open on
 * their own route; a sheet, a side sheet or a bottom sheet is for a short act
 * that ends where it started.
 *
 * Scoped to the product's pages (`src/pages`) and the gallery's example screens
 * (`src/gallery/screens`): the house's own pieces, the base components and the
 * shelf of samples are not pages. A page that must keep a sheet says why, in one
 * line: `@sheet <reason>`.
 *
 *   drawerProblems(path, source) → [{ line, message }]
 *
 * Kept, never flagged: `ConfirmDialog`, `Dialog`, popovers, menus, `FloatingPanel`,
 * `CardListDetail` (a short list with its detail, inside a page), the phone's
 * navigation drawer and the assistant's dock (the shell's, not a page's).
 */

/** What opens a record, its detail or its edit over the page instead of on its own route. */
const DRAWERS = [
  { pattern: /import\s*\{[^}]*\bRecordDetail\b[^}]*\}\s*from\s+["']@\/house\/record\/record-detail["']/, what: "RecordDetail" },
  { pattern: /import\s*\{[^}]*\bListDetail\b[^}]*\}\s*from\s+["']@\/house\/record\/list-detail["']/, what: "ListDetail" },
  { pattern: /from\s+["']@\/stacks\/ui\/(side-sheet|bottom-sheet|drawer)["']/, what: "a sheet of the base" },
  { pattern: /from\s+["']@\/house\/controls\/side-sheet["']/, what: "a sheet" },
  { pattern: /<RecordDetail\b/, what: "RecordDetail" },
  { pattern: /<ListDetail\b/, what: "ListDetail" },
  { pattern: /<(SideSheet|BottomSheet|Drawer)\b/, what: "a sheet" },
  { pattern: /<(Dialog|Modal)\b(?:(?!<\/\1>)[\s\S])*?<RecordPage\b/, what: "a record in a dialog" },
];

/** The pages the rule holds for. */
export const isCheckedPage = (rel) => /^src\/(pages|gallery\/screens)\/.+\.tsx$/.test(rel) && !/-data\.tsx$/.test(rel);

const lineOf = (source, index) => source.slice(0, index).split("\n").length;

/**
 * The problems of one page: each drawer it opens, unless the page carries
 * `@sheet <reason>`. A `@sheet` with no reason is itself a problem.
 */
export function drawerProblems(rel, source) {
  if (!isCheckedPage(rel)) return [];
  const sheet = source.match(/@sheet\b([^\n*]*)/);
  if (sheet) {
    return sheet[1].trim().length >= 8 ? [] : [{ line: lineOf(source, sheet.index), message: "R7 @sheet needs its reason: why a sheet, and not the record's own route" }];
  }
  const problems = [];
  const seen = new Set();
  for (const { pattern, what } of DRAWERS) {
    const match = source.match(pattern);
    if (!match || seen.has(what)) continue;
    seen.add(what);
    problems.push({
      line: lineOf(source, match.index),
      message: `R7 ${what}: a record, its detail and its edit open on their own route (RecordPage, a link or rowHref). A sheet only for a short act; a page that must keep one says why with \`@sheet <reason>\``,
    });
  }
  return problems;
}
