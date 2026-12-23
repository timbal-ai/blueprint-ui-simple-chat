/**
 * The words a base component carries, in Spanish: the pack the sync puts
 * on every source when `src/app/config.ts` says `locale: "es"`
 * (`scripts/locales/index.mjs`).
 *
 * the base writes its own words in English: the footer of a table, the menu
 * of a board's column, the steps of a tracker, what a live region says. A
 * screen can pass most labels as props; what it cannot reach is rewritten
 * here, on every sync. A rule names a file and an exact piece of its source; a
 * rule that no longer finds its target stops the sync, because upstream
 * changed what it was written against.
 *
 *   ["from", "to"]        an exact piece of source, every occurrence
 *   line("from", "to")    a line of JSX text that holds nothing else
 */

const line = (from, to) => ({ line: from, to });

/* ── every component ─────────────────────────────────────────────── */
// A month and a weekday are Spanish words. Numbers, money and dates follow `intl` and the config's currency.
const EVERYWHERE = [
  ['["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]', '["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]'],
  ['["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]', '["dom", "lun", "mar", "mié", "jue", "vie", "sáb"]'],
  ['["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]', '["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]'],
];

/* ── by file ─────────────────────────────────────────────────────── */
const WORDS = {
  "ui/theme-toggle.tsx": [
    ['lightLabel = "Light"', 'lightLabel = "Claro"'],
    ['darkLabel = "Dark"', 'darkLabel = "Oscuro"'],
    ['(ariaLabel ?? "Theme")', '(ariaLabel ?? "Tema")'],
  ],
  "ui/pagination.tsx": [
    line("Rows per page", "Filas por página"),
    ['aria-label="Rows per page"', 'aria-label="Filas por página"'],
    ['dir < 0 ? "Previous page" : "Next page"', 'dir < 0 ? "Página anterior" : "Página siguiente"'],
    ["`${range} of ${nf.format(total)}", "`${range} de ${nf.format(total)}"],
    ["`Page ${nf.format(page)} of ${nf.format(count)}`", "`Página ${nf.format(page)} de ${nf.format(count)}`"],
    ["aria-label={`Page ${nf.format(s)}`}", "aria-label={`Página ${nf.format(s)}`}"],
    ["aria-label={`Jump to page ${nf.format(s.to)}`}", "aria-label={`Ir a la página ${nf.format(s.to)}`}"],
    ["title={`Page ${nf.format(s.to)}`}", "title={`Página ${nf.format(s.to)}`}"],
  ],
  "ui/filter-chips.tsx": [
    ['clearLabel = "Clear"', 'clearLabel = "Quitar"'],
    ['"aria-label": ariaLabel = "Filters"', '"aria-label": ariaLabel = "Filtros"'],
    ['typeof all === "string" ? all : "All"', 'typeof all === "string" ? all : "Todo"'],
  ],
  "ui/popover.tsx": [['aria-label="Close"', 'aria-label="Cerrar"']],
  "ui/search-input.tsx": [
    ['placeholder = "Search"', 'placeholder = "Buscar"'],
    ['recentLabel = "Recent"', 'recentLabel = "Recientes"'],
    ['"aria-label": ariaLabel = "Search"', '"aria-label": ariaLabel = "Buscar"'],
    ['aria-label="Clear search"', 'aria-label="Borrar la búsqueda"'],
  ],
  "ui/combobox.tsx": [
    ['placeholder = "Search"', 'placeholder = "Buscar"'],
    ["emptyText = (q) => `No matches for “${q}”`", "emptyText = (q) => `Nada para «${q}»`"],
    ['aria-label={open ? "Hide options" : "Show options"}', 'aria-label={open ? "Ocultar las opciones" : "Ver las opciones"}'],
  ],
  "ui/copy-button.tsx": [
    ['copiedLabel = "Copied"', 'copiedLabel = "Copiado"'],
    ['ariaLabel ?? label ?? "Copy"', 'ariaLabel ?? label ?? "Copiar"'],
  ],
  "ui/skeleton.tsx": [
    ['label = "Loading"', 'label = "Cargando"'],
    ['layout === "list" ? "Loading list" : layout === "card" ? "Loading card" : "Loading table"', 'layout === "list" ? "Cargando la lista" : layout === "card" ? "Cargando" : "Cargando la tabla"'],
  ],
  "ui/timeline.tsx": [
    ["moreLabel = (n) => `Show ${n} more`", "moreLabel = (n) => `Ver ${n} más`"],
    ['lessLabel = "Show less"', 'lessLabel = "Ver menos"'],
    ['"aria-label": ariaLabel = "Activity"', '"aria-label": ariaLabel = "Actividad"'],
  ],
  "ui/leaderboard.tsx": [
    [">You</span>", ">Tú</span>"],
    ['<span className="sr-only">Rank {rank}</span>', '<span className="sr-only">Puesto {rank}</span>'],
    ["${lead.name} leads with ${format(lead.score)}${yourIndex >= 0 ? `. Your rank: ${yourIndex + 1}` : \"\"}", "${lead.name} va en cabeza con ${format(lead.score)}${yourIndex >= 0 ? `. Tu puesto: ${yourIndex + 1}` : \"\"}"],
    ["`Your rank: ${yourIndex + 1}. Scroll to your row.`", "`Tu puesto: ${yourIndex + 1}. Ir a tu fila.`"],
  ],
  "ui/date-chip.tsx": [
    ['label = "Due",', 'label = "Vence",'],
    ["words = `Done ${short(d, today, locale)}`", "words = `Hecho ${short(d, today, locale)}`"],
    ["spoken = `Done ${long(d, locale)}`", "spoken = `Hecho ${long(d, locale)}`"],
    ["${late}d late` :", "${late} d tarde` :"],
    ['spoken = `Overdue: ${lower} ${long(due, locale)}${late ? `, ${late} ${late === 1 ? "day" : "days"} late` : ""}`', 'spoken = `Fuera de plazo: ${lower} ${long(due, locale)}${late ? `, ${late} ${late === 1 ? "día" : "días"} tarde` : ""}`'],
    ['left === 0 ? "Today" : left === 1 ? "Tomorrow" : `In ${left} days`', 'left === 0 ? "Hoy" : left === 1 ? "Mañana" : `En ${left} días`'],
    ['state === "due-soon" ? "Due soon: " : state === "overdue" ? "Overdue: " : "Done: "', 'state === "due-soon" ? "Pronto: " : state === "overdue" ? "Fuera de plazo: " : "Hecho: "'],
  ],
  // The house's wording is already on it : "Approve", "Approved".
  "ui/approval-request.tsx": [
    ['status === "approved" ? "Approved" : status === "always" ? "Always allowed for this tool" : status === "denied" ? "Denied" : ""', 'status === "approved" ? "Aprobado" : status === "always" ? "Aprobado siempre" : status === "denied" ? "Denegado" : ""'],
    ['{high ? "High risk" : "Low risk"}', '{high ? "Riesgo alto" : "Riesgo bajo"}'],
    line("Deny", "Denegar"),
    line("Always allow", "Permitir siempre"),
    line("Approve", "Aprobar"),
  ],
};

export const es = { intl: "es-ES", everywhere: EVERYWHERE, words: WORDS };
