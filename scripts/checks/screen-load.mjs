/**
 * How much a screen asks of the person who opens it, read from its code (R1, R3, R7, R9). What no
 * screen should ship: a list of records drawn by hand, filters beside a table that has its own bar,
 * a cell with two states, a row with three buttons, a line of four facts, a set of states that are
 * all the same yellow.
 *
 *   loadProblems(files, { entry }) → [{ path, line, message, warn? }]     files: [{ path, text }], a page with its local parts
 *   toneProblems(files) → [{ path, line, message }]            every place that gives a state its tone
 *
 * A page that must keep a list of its own says why in one line, `@list <reason>`: it is then a
 * warning, for the reviewer to look at, never silence.
 */
import ts from "typescript";

const STATE = new Set(["StatusBadge", "StateMark", "Badge", "Chip"]);
const ACT = new Set(["Button", "ConfirmButton", "IconButton", "GlyphButton", "ResultButton", "button"]);
const OPENS = new Set(["RecordLink", "Link", "NavLink", "OpenLink", "a"]);
/** What narrows a list. `PeriodPicker` is not here: the span of a line of figures is its own control. */
const FILTER = new Set(["Select", "FilterSelect", "DatePicker", "DateRangePicker", "Combobox", "SearchInput", "SegmentedControl", "ToggleGroup", "MultiSelect"]);
/** Where those controls are a form's, a question's or the table's own. */
const FORM = new Set(["Dialog", "SideSheet", "ConfirmDialog", "Popover", "form", "Fields", "FieldRow", "Field", "FieldAdder", "HeaderActions", "RecordSection", "RecordPage", "TablePanel", "SetupWizard"]);

const parse = (path, text) => ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const tagOf = (node) => (ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : undefined);
const nameOf = (node) => tagOf(node)?.tagName.getText();
const lineOf = (node) => node.getSourceFile().getLineAndCharacterOfPosition(node.getStart()).line + 1;
const unwrap = (node) => {
  let inner = node;
  while (inner && (ts.isParenthesizedExpression(inner) || ts.isAsExpression(inner))) inner = inner.expression;
  return inner;
};

/** The components the page writes for itself, by name, across its files. */
function ownComponents(sources) {
  const own = new Map();
  for (const source of sources) {
    for (const node of source.statements) {
      if (ts.isFunctionDeclaration(node) && node.name && node.body && /^[A-Z]/.test(node.name.text)) own.set(node.name.text, node.body);
      if (!ts.isVariableStatement(node)) continue;
      for (const { name, initializer } of node.declarationList.declarations) {
        const made = initializer && unwrap(initializer);
        if (ts.isIdentifier(name) && /^[A-Z]/.test(name.text) && made && ts.isArrowFunction(made)) own.set(name.text, made.body);
      }
    }
  }
  return own;
}

/** What a function returns, or the expression an arrow is. */
function returned(body) {
  const direct = unwrap(body);
  if (!ts.isBlock(direct)) return direct;
  let last;
  for (const node of direct.statements) if (ts.isReturnStatement(node) && node.expression) last = unwrap(node.expression);
  return last;
}

/**
 * How many of `names` a person can see at once in `node`: the larger branch of a choice, both sides
 * of everything else, a repeated one as two, and what the page's own components draw inside.
 */
function seen(node, names, own, open = new Set()) {
  if (!node) return 0;
  if (ts.isConditionalExpression(node)) return Math.max(seen(node.whenTrue, names, own, open), seen(node.whenFalse, names, own, open));
  if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === "map") {
    return Math.min(2 * node.arguments.reduce((sum, item) => sum + seen(item, names, own, open), 0), 6);
  }
  let count = 0;
  const name = nameOf(node);
  if (name && names.has(name)) return 1;
  if (name && own.has(name) && !open.has(name)) count += seen(own.get(name), names, own, new Set([...open, name]));
  ts.forEachChild(node, (child) => {
    count += seen(child, names, own, open);
  });
  return count;
}

/** The element a drawn row starts with, through the page's own component. */
function rootOf(node, own, depth = 0) {
  let root = unwrap(node);
  if (root && ts.isConditionalExpression(root)) root = unwrap(root.whenTrue);
  if (root && ts.isJsxFragment(root)) return "fragment";
  const name = root && nameOf(root);
  return name && own.has(name) && depth < 4 ? rootOf(returned(own.get(name)), own, depth + 1) : name;
}

const keyOf = (node) => (ts.isPropertyAssignment(node) || ts.isMethodDeclaration(node) || ts.isShorthandPropertyAssignment(node)) && node.name ? node.name.getText().replace(/["']/g, "") : undefined;
const inside = (node, names) => {
  for (let at = node.parent; at; at = at.parent) if (names.has(nameOf(at))) return true;
  return false;
};
const functionOf = (node) => {
  let last;
  for (let at = node.parent; at; at = at.parent) if (ts.isFunctionDeclaration(at) || ts.isArrowFunction(at) || ts.isFunctionExpression(at)) last = at;
  return last;
};
/** What a person is asked to fill in; a switch or a tick is a choice already made. */
const ASKS = new Set(["Input", "Textarea", "Select", "Combobox", "DatePicker", "TimeInput", "CurrencyInput", "AmountInput", "NumberInput", "PhoneInput", "FileUpload", "MultiLine", "PickOrCreate"]);
/** A box with a name on it: what an entry stacks when nothing leads. */
const BOX = new Set(["Panel", "TablePanel", "RecordSection", "SectionHeading", "h2", "h3"]);
const attr = (node, key) => tagOf(node)?.attributes.properties.find((item) => ts.isJsxAttribute(item) && item.name.getText() === key);

const dots = (text) => (text.match(/ [·•|] /g) ?? []).length;

export function loadProblems(files, { entry = false } = {}) {
  const sources = files.filter(({ path }) => path.endsWith(".tsx")).map(({ path, text }) => parse(path, text));
  const own = ownComponents(sources);
  const problems = [];
  const reasons = files.map(({ text }) => /@list\b([^\n*]*)/.exec(text)?.[1].trim()).filter((reason) => reason !== undefined);
  const say = (node, message, warn) => problems.push({ path: node.getSourceFile().fileName, line: lineOf(node), message, ...(warn ? { warn } : null) });

  // The first screen: how many named boxes it stacks, its own components read through.
  if (entry) {
    const page = sources[0]?.statements.find((node) => ts.isFunctionDeclaration(node) && node.modifiers?.some((item) => item.kind === ts.SyntaxKind.DefaultKeyword));
    const names = [];
    const walked = new Set();
    const look = (node) => {
      const name = nameOf(node);
      // A start is judged by its own check (`start-screen.mjs`): its cards are meant to be several.
      if (name === "StartPage") return;
      if (name && BOX.has(name) && (/^h\d$/.test(name) || attr(node, "title"))) {
        names.push(attr(node, "title")?.initializer?.getText().replace(/^["'{]+|["'}]+$/g, "").slice(0, 28) ?? name);
        if (name === "Panel" || name === "RecordSection") return;
      }
      if (name && own.has(name) && !walked.has(name)) {
        walked.add(name);
        look(own.get(name));
      }
      ts.forEachChild(node, look);
    };
    if (page) look(page);
    if (names.length > 2) say(page, `the entry stacks ${names.length} titled boxes (${names.slice(0, 5).join(", ")}): one object leads and fills the first viewport, in the shape of the work (registry/INDEX.md §2). To receive the person with several cards, use \`StartPage\` (registry/starts.md) (R1)`);
  }

  for (const source of sources) {
    const tables = [];
    const controls = [];
    const visit = (node) => {
      const name = nameOf(node);
      if (name === "dl") say(node, "facts drawn by hand: `Facts` (@/house/record/record-fields) keeps each label beside its value, in two columns where there is room, and lines up amounts that add (R3)", true);
      if (name === "TablePanel") tables.push(node);
      if (name && FILTER.has(name) && !inside(node, FORM)) controls.push(node);

      // A cell: one state, two acts at most.
      if (keyOf(node) === "cell" && node.parent.properties?.some((item) => keyOf(item) === "header")) {
        const states = seen(node, STATE, own);
        if (states > 1) say(node, `${states} states in one cell: a row says the one that decides what to do; another that matters is a column of its own, the rest is on the record (R7, R9)`);
        const acts = seen(node, ACT, own);
        if (acts > 2) say(node, `${acts} buttons in one cell: a row shows one act, in \`rowActions\`; the others are in the record or in «…» (R1)`);
      }
      if (keyOf(node) === "rowActions" || (ts.isJsxAttribute(node) && node.name.getText() === "rowActions")) {
        const acts = seen(node, ACT, own);
        if (acts > 2) say(node, `${acts} buttons at the end of every row: one act shown, the others in the record or in «…» (R1)`);
      }
      if (ts.isArrayLiteralExpression(node)) {
        const columns = node.elements.filter((item) => ts.isObjectLiteralExpression(item) && item.properties.some((prop) => keyOf(prop) === "header") && item.properties.some((prop) => keyOf(prop) === "id"));
        if (columns.length > 7 && !/\bsideways\b/.test(source.text)) say(node, `${columns.length} columns: which are read to choose a row? Five or six say it; the rest is on the record (R1)`, true);
        // Three that never leave do not fit 343 px: the last of them, often the state, leaves without a word.
        const held = columns.filter((item) => item.properties.some((prop) => keyOf(prop) === "priority" && prop.initializer?.getText() === "1"));
        if (held.length > 2) say(node, `${held.length} columns with \`priority: 1\`: a phone holds two, the name and what decides (the state, or the amount); the others are 2 and on`, true);
      }

      // A filter with one choice draws nothing, or a control that does nothing.
      if (name === "FilterSelect" || name === "Select") {
        const list = attr(node, "options")?.initializer?.expression;
        const only = list && ts.isArrayLiteralExpression(list) && !list.elements.some(ts.isSpreadElement) && list.elements.length < 2;
        if (only) say(node, `a ${name} with ${list.elements.length} choice${list.elements.length === 1 ? "" : "s"}: there is nothing to choose, take it out (R7)`, true);
      }
      // A form that asks for everything at once.
      if (name === "Fields") {
        const asked = seen(node, ASKS, own);
        if (asked > 8) say(node, `${asked} fields in view: which does the person have to fill, and which can the product know, propose or leave for later (\`FieldAdder\`, a fold)? (R1, R7)`, true);
      }

      // Records drawn by hand, one after another.
      if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === "map" && node.arguments[0] && (ts.isArrowFunction(node.arguments[0]) || ts.isFunctionExpression(node.arguments[0]))) {
        const row = returned(node.arguments[0].body);
        const root = row && rootOf(row, own);
        if (root && (/^[a-z]/.test(root) || root === "Card" || root === "Panel" || root === "Cell")) {
          const states = seen(row, STATE, own);
          const acts = seen(row, ACT, own);
          const links = seen(row, OPENS, own);
          if ((states > 0 && acts + links > 0) || (acts > 1 && links > 0)) {
            const kept = reasons.find((reason) => reason.length >= 20);
            say(
              node,
              kept ? `a list of its own, kept because: ${kept.slice(0, 90)}` : `a list of records drawn by hand (<${root}> with ${[states && `${states} state${states > 1 ? "s" : ""}`, acts && `${acts} button${acts > 1 ? "s" : ""}`, links && `${links} link${links > 1 ? "s" : ""}`].filter(Boolean).join(", ")}): it is a \`TablePanel\` (a column per fact, one act in \`rowActions\`), \`RecordRows\` inside a record, or a block that decides one at a time. If none can, \`@list <reason>\` (R3)`,
              Boolean(kept),
            );
          }
        }
      }

      // A line that is a list of facts.
      const parts = ts.isTemplateExpression(node) ? dots(node.getText())
        : ts.isJsxElement(node) ? dots(node.children.filter((child) => ts.isJsxText(child)).map((child) => child.text.replace(/\s+/g, " ")).join(" "))
          : ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === "join" && /^["'`] [·•|] ["'`]$/.test(node.arguments[0]?.getText() ?? "") ? (/^\[([\s\S]*)\]/.test(node.expression.expression.getText()) ? listLength(node.expression.expression) - 1 : 0)
            : 0;
      if (parts > 2) say(node, `${parts + 1} facts in one line: a line under a name says one or two; what is compared is a column, the rest is on the record (R7)`);
      ts.forEachChild(node, visit);
    };
    visit(source);

    // Filters beside the table: the bar is the filter.
    for (const table of tables) {
      const home = functionOf(table);
      // List or board is a way of looking, not a filter: its switch may stand beside the table that draws both.
      const looks = tagOf(table).attributes.properties.some((attr) => ts.isJsxAttribute(attr) && attr.name.getText() === "board");
      const loose = controls.filter((control) => functionOf(control) === home && !(looks && nameOf(control) === "SegmentedControl"));
      const drawn = [];
      const look = (node) => {
        const name = nameOf(node);
        if (name && FORM.has(name) && name !== "HeaderActions") return;
        if (name && own.has(name) && name !== "TablePanel" && seenLoose(own.get(name), own) > 0) drawn.push(node);
        ts.forEachChild(node, look);
      };
      if (home) look(home);
      const first = loose[0] ?? drawn[0];
      if (!first) continue;
      const names = [...new Set([...loose, ...drawn].map(nameOf))].slice(0, 4).join(", ");
      say(first, `${names} beside a \`TablePanel\`: a list has one bar and every filter is in it. Give the table a \`fields\` entry each (\`kind: "date"\` for a date, in place of From and To), a \`views\` entry for the main split, and take these out (R7, R11)`);
      break;
    }
    // Many dropdowns over a view that is not a table: the same bar, without one.
    if (!tables.length) {
      const homes = Map.groupBy ? Map.groupBy(controls, functionOf) : new Map([[undefined, controls]]);
      for (const group of homes.values()) {
        const narrowing = group.filter((control) => nameOf(control) !== "SegmentedControl" && nameOf(control) !== "ToggleGroup");
        if (narrowing.length > 2) say(narrowing[0], `${narrowing.length} dropdowns over one view: \`SearchFilterBar\` holds them all in one line, by typing (R7, R11)`);
      }
    }
  }
  return problems;
}

/** The elements of the array a `.join(" · ")` reads, through a `.filter(Boolean)`. */
function listLength(node) {
  let at = node;
  while (at && ts.isCallExpression(at) && ts.isPropertyAccessExpression(at.expression)) at = at.expression.expression;
  return at && ts.isArrayLiteralExpression(at) ? at.elements.length : 0;
}

/** The narrowing controls a page's own component draws outside any form. */
function seenLoose(body, own, open = new Set()) {
  let count = 0;
  const look = (node) => {
    const name = nameOf(node);
    if (name && FORM.has(name)) return;
    if (name && FILTER.has(name)) count += 1;
    if (name && own.has(name) && !open.has(name)) count += seenLoose(own.get(name), own, new Set([...open, name]));
    ts.forEachChild(node, look);
  };
  look(body);
  return count;
}

const ATTENTION = new Set(["warning", "danger", "orange"]);
/** Words of the normal course of things, in the kit's languages: none asks anyone to act now. */
const ORDINARY = /^(?:new|nuev[oa]s?|nou|nova|upcoming|next|pr[oóò]xim[oa]s?|properes?|scheduled|programad[oa]s?|programat|programada|planned|planificad[oa]s?|planificat|planificada|draft|borrador|esborrany|open|abiert[oa]s?|obert|oberta|in progress|en curso|en curs|medium|media|mitj[aà]n?a?|normal|low|baja|baixa|unknown|sin datos|sense dades|desconocid[oa]|desconegut|desconeguda|paused|en pausa|pausad[oa]|pausat|pausada)$/i;

/** The states the product names, wherever it gives one a tone. */
export function toneProblems(files) {
  const states = [];
  for (const { path, text } of files) {
    for (const match of text.matchAll(/\{([^{}]*\btone:\s*"(\w+)"[^{}]*)\}/g)) {
      const label = /\blabel:\s*(?:"([^"]+)"|\w+\(\s*"([^"]+)")/.exec(match[1]);
      if (!label) continue;
      states.push({ path, line: text.slice(0, match.index).split("\n").length, label: label[1] ?? label[2], loud: ATTENTION.has(match[2]) && !/\bemphasis:\s*"quiet"/.test(match[1]) });
    }
  }
  const problems = [];
  for (const state of states) {
    if (state.loud && ORDINARY.test(state.label)) problems.push({ path: state.path, line: state.line, message: `"${state.label}" in the attention yellow: nobody has to act on it now. \`info\` under way, \`neutral\` new or planned, \`success\` done; keep \`warning\` for what waits on a person and \`danger\` for what is late or failed (R9, registry/design.md §3)` });
  }
  const loud = states.filter((state) => state.loud);
  if (states.length > 4 && loud.length > states.length / 2) {
    problems.push({ path: loud[0].path, line: loud[0].line, message: `${loud.length} of ${states.length} states are in the attention yellow (${loud.slice(0, 6).map((state) => state.label).join(", ")}): when most of a list is yellow nothing stands out. A priority or a kind is words in a column, not a state (R9, registry/design.md §3)` });
  }
  return problems;
}
