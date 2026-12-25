/**
 * The words a base component carries, in Catalan: the pack the sync puts on
 * every source when `src/app/config.ts` says `locale: "ca"`. The rules are
 * the ones `es.mjs` explains, on the same pieces of source.
 */

const line = (from, to) => ({ line: from, to });

/* ── every component ─────────────────────────────────────────────── */
const EVERYWHERE = [
  ['["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]', '["gen", "febr", "març", "abr", "maig", "juny", "jul", "ag", "set", "oct", "nov", "des"]'],
  ['["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]', '["dg", "dl", "dt", "dc", "dj", "dv", "ds"]'],
  ['["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]', '["diumenge", "dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte"]'],
];

/* ── by file ─────────────────────────────────────────────────────── */
const WORDS = {
  "ui/theme-toggle.tsx": [
    ['lightLabel = "Light"', 'lightLabel = "Clar"'],
    ['darkLabel = "Dark"', 'darkLabel = "Fosc"'],
    ['(ariaLabel ?? "Theme")', '(ariaLabel ?? "Tema")'],
  ],
  "ui/pagination.tsx": [
    line("Rows per page", "Files per pàgina"),
    ['aria-label="Rows per page"', 'aria-label="Files per pàgina"'],
    ['dir < 0 ? "Previous page" : "Next page"', 'dir < 0 ? "Pàgina anterior" : "Pàgina següent"'],
    ["`${range} of ${nf.format(total)}", "`${range} de ${nf.format(total)}"],
    ["`Page ${nf.format(page)} of ${nf.format(count)}`", "`Pàgina ${nf.format(page)} de ${nf.format(count)}`"],
    ["aria-label={`Page ${nf.format(s)}`}", "aria-label={`Pàgina ${nf.format(s)}`}"],
    ["aria-label={`Jump to page ${nf.format(s.to)}`}", "aria-label={`Ves a la pàgina ${nf.format(s.to)}`}"],
    ["title={`Page ${nf.format(s.to)}`}", "title={`Pàgina ${nf.format(s.to)}`}"],
  ],
  "ui/filter-chips.tsx": [
    ['clearLabel = "Clear"', 'clearLabel = "Treu"'],
    ['"aria-label": ariaLabel = "Filters"', '"aria-label": ariaLabel = "Filtres"'],
    ['typeof all === "string" ? all : "All"', 'typeof all === "string" ? all : "Tot"'],
  ],
  "ui/popover.tsx": [['aria-label="Close"', 'aria-label="Tanca"']],
  "ui/search-input.tsx": [
    ['placeholder = "Search"', 'placeholder = "Cerca"'],
    ['recentLabel = "Recent"', 'recentLabel = "Recents"'],
    ['"aria-label": ariaLabel = "Search"', '"aria-label": ariaLabel = "Cerca"'],
    ['aria-label="Clear search"', 'aria-label="Esborra la cerca"'],
  ],
  "ui/combobox.tsx": [
    ['placeholder = "Search"', 'placeholder = "Cerca"'],
    ["emptyText = (q) => `No matches for “${q}”`", "emptyText = (q) => `Res per a «${q}»`"],
    ['aria-label={open ? "Hide options" : "Show options"}', 'aria-label={open ? "Amaga les opcions" : "Mostra les opcions"}'],
  ],
  "ui/copy-button.tsx": [
    ['copiedLabel = "Copied"', 'copiedLabel = "Copiat"'],
    ['ariaLabel ?? label ?? "Copy"', 'ariaLabel ?? label ?? "Copia"'],
  ],
  "ui/skeleton.tsx": [
    ['label = "Loading"', 'label = "S’està carregant"'],
    ['layout === "list" ? "Loading list" : layout === "card" ? "Loading card" : "Loading table"', 'layout === "list" ? "S’està carregant la llista" : layout === "card" ? "S’està carregant" : "S’està carregant la taula"'],
  ],
  "ui/timeline.tsx": [
    ["moreLabel = (n) => `Show ${n} more`", "moreLabel = (n) => `Mostra’n ${n} més`"],
    ['lessLabel = "Show less"', 'lessLabel = "Mostra’n menys"'],
    ['"aria-label": ariaLabel = "Activity"', '"aria-label": ariaLabel = "Activitat"'],
  ],
  "ui/leaderboard.tsx": [
    [">You</span>", ">Tu</span>"],
    ['<span className="sr-only">Rank {rank}</span>', '<span className="sr-only">Posició {rank}</span>'],
    ["${lead.name} leads with ${format(lead.score)}${yourIndex >= 0 ? `. Your rank: ${yourIndex + 1}` : \"\"}", "${lead.name} va al capdavant amb ${format(lead.score)}${yourIndex >= 0 ? `. La teva posició: ${yourIndex + 1}` : \"\"}"],
    ["`Your rank: ${yourIndex + 1}. Scroll to your row.`", "`La teva posició: ${yourIndex + 1}. Ves a la teva fila.`"],
  ],
  "ui/date-chip.tsx": [
    ['label = "Due",', 'label = "Venç",'],
    ["words = `Done ${short(d, today, locale)}`", "words = `Fet ${short(d, today, locale)}`"],
    ["spoken = `Done ${long(d, locale)}`", "spoken = `Fet ${long(d, locale)}`"],
    ["${late}d late` :", "${late} d tard` :"],
    ['spoken = `Overdue: ${lower} ${long(due, locale)}${late ? `, ${late} ${late === 1 ? "day" : "days"} late` : ""}`', 'spoken = `Fora de termini: ${lower} ${long(due, locale)}${late ? `, ${late} ${late === 1 ? "dia" : "dies"} tard` : ""}`'],
    ['left === 0 ? "Today" : left === 1 ? "Tomorrow" : `In ${left} days`', 'left === 0 ? "Avui" : left === 1 ? "Demà" : `D’aquí a ${left} dies`'],
    ['state === "due-soon" ? "Due soon: " : state === "overdue" ? "Overdue: " : "Done: "', 'state === "due-soon" ? "Aviat: " : state === "overdue" ? "Fora de termini: " : "Fet: "'],
  ],
  // The house's wording is already on it : "Approve", "Approved".
  "ui/approval-request.tsx": [
    ['status === "approved" ? "Approved" : status === "always" ? "Always allowed for this tool" : status === "denied" ? "Denied" : ""', 'status === "approved" ? "Aprovat" : status === "always" ? "Aprovat sempre" : status === "denied" ? "Denegat" : ""'],
    ['{high ? "High risk" : "Low risk"}', '{high ? "Risc alt" : "Risc baix"}'],
    line("Deny", "Denega"),
    line("Always allow", "Permet sempre"),
    line("Approve", "Aprova"),
  ],
};

export const ca = { intl: "ca-ES", everywhere: EVERYWHERE, words: WORDS };
