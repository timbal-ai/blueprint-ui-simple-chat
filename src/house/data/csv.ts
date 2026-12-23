/** A file as a person exports it: the first line names the columns. */
export interface Sheet {
  headers: string[];
  rows: string[][];
}

export interface ImportField {
  id: string;
  label: string;
  required?: boolean;
  /** Other names the column goes by in the files people bring. */
  aliases?: readonly string[];
  /** What is wrong with a value, in a few words; undefined when it is good. Not asked about an empty one. */
  check?: (value: string) => string | undefined;
}

export type ColumnMap = Record<string, number | null>;
export interface ImportProblem {
  /** The line in the file, counting its headings, as a spreadsheet numbers it. */
  line: number;
  field: string;
  message: string;
}

/** Commas, semicolons or tabs, whichever parts the headings most; Excel writes `;` where the comma is the decimal. */
function separatorOf(text: string) {
  let quoted = false;
  const seen: Record<string, number> = { ",": 0, ";": 0, "\t": 0 };
  for (const char of text) {
    if (char === '"') quoted = !quoted;
    else if (!quoted && (char === "\n" || char === "\r")) break;
    else if (!quoted && char in seen) seen[char]++;
  }
  return Object.entries(seen).reduce((best, next) => (next[1] > best[1] ? next : best))[0];
}

export function parseCsv(source: string): Sheet {
  const text = source.replace(/^\uFEFF/, "");
  const separator = separatorOf(text);
  const lines: string[][] = [];
  let line: string[] = [];
  let cell = "";
  let quoted = false;
  const endCell = () => { line.push(cell.trim()); cell = ""; };
  const endLine = () => { endCell(); lines.push(line); line = []; };
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (char === '"' && !cell.trim()) { cell = ""; quoted = true; }
    else if (char === separator) endCell();
    else if (char === "\n") endLine();
    else if (char !== "\r") cell += char;
  }
  if (cell || line.length) endLine();
  const [headers = [], ...rows] = lines;
  return { headers, rows };
}

/** Spreadsheets here still save in the old Windows encoding: an accent must not arrive as a "�". */
export function decodeText(bytes: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

/** Each field with the column that carries its name. A column is used once. */
export function matchColumns(fields: readonly ImportField[], headers: readonly string[]): ColumnMap {
  const free = headers.map(plain);
  return Object.fromEntries(fields.map((field) => {
    const names = [field.label, field.id, ...(field.aliases ?? [])].map(plain).filter(Boolean);
    const at = free.findIndex((header) => names.includes(header));
    if (at >= 0) free[at] = "";
    return [field.id, at >= 0 ? at : null];
  }));
}

/** The rows that can go in, and what stops the others. A blank line is neither. */
export function readRows(sheet: Sheet, fields: readonly ImportField[], columns: ColumnMap, needed: string) {
  const ready: Record<string, string>[] = [];
  const problems: ImportProblem[] = [];
  let refused = 0;
  sheet.rows.forEach((cells, index) => {
    if (cells.every((cell) => !cell)) return;
    const before = problems.length;
    const values: Record<string, string> = {};
    for (const field of fields) {
      const at = columns[field.id];
      const value = at === null || at === undefined ? "" : cells[at] ?? "";
      const message = value ? field.check?.(value) : field.required ? needed : undefined;
      if (message) problems.push({ line: index + 2, field: field.label, message });
      values[field.id] = value;
    }
    if (problems.length === before) ready.push(values);
    else refused++;
  });
  return { ready, problems, refused };
}
