export type JsonValue = null | string | boolean | number | JsonValue[] | { [key: string]: JsonValue };

export interface JsonEntry {
  key: string;
  path: string;
  parent: string;
  depth: number;
  index: boolean;
  value: JsonValue;
  size?: number;
}

function children(value: JsonValue): [string, JsonValue][] | undefined {
  return value !== null && typeof value === "object" ? Object.entries(value) : undefined;
}

/** A path is also the identity of a row. Never confuse a literal key like "a.b" with a nested property. */
function childPath(parent: string, key: string, index: boolean) {
  if (index) return `${parent}[${key}]`;
  if (!/^[a-zA-Z_$][\w$]*$/.test(key)) return `${parent}[${JSON.stringify(key)}]`;
  return parent ? `${parent}.${key}` : key;
}

/** Keep the complete index in reading order; search can reveal a key in a closed branch. */
export function jsonEntries(data: JsonValue) {
  const rows: JsonEntry[] = [];
  const stack = [{ parent: "", depth: 0, index: Array.isArray(data), pairs: children(data) ?? [], next: 0 }];
  while (stack.length) {
    const frame = stack[stack.length - 1];
    if (frame.next === frame.pairs.length) {
      stack.pop();
      continue;
    }
    const [key, value] = frame.pairs[frame.next++];
    const { parent, depth, index } = frame;
    const path = childPath(parent, key, index);
    const pairs = children(value);
    rows.push({ parent, depth, index, key, value, path, size: pairs?.length });
    if (pairs?.length) stack.push({ parent: path, depth: depth + 1, pairs, index: Array.isArray(value), next: 0 });
  }
  return rows;
}

/** Search expands ancestors temporarily without changing the user's disclosure choices. */
export function jsonView(entries: JsonEntry[], expanded: ReadonlySet<string>, search: string) {
  const query = search.trim().toLowerCase();
  const reveal = new Set<string>();
  let matches = 0;
  if (query) {
    for (let i = entries.length - 1; i >= 0; i--) {
      const { key, path, parent } = entries[i];
      const hit = key.toLowerCase().includes(query);
      if (hit) matches++;
      if (hit || reveal.has(path)) reveal.add(parent);
    }
  }
  const rows = [];
  let visibleDepth = 0;
  for (const entry of entries) {
    if (entry.depth > visibleDepth) continue;
    const open = entry.size === undefined ? undefined : expanded.has(entry.path) || reveal.has(entry.path);
    const at = query ? entry.key.toLowerCase().indexOf(query) : -1;
    rows.push({ ...entry, open, at, faint: !!query && at < 0 && !reveal.has(entry.path) });
    visibleDepth = entry.depth + (open ? 1 : 0);
  }
  return { rows, matches, query };
}

export function jsonMove(rows: ReturnType<typeof jsonView>["rows"], current: number, key: string) {
  const row = rows[current];
  if (!row) return;
  switch (key) {
    case "Home": return 0;
    case "End": return rows.length - 1;
    case "ArrowDown": return Math.min(rows.length - 1, current + 1);
    case "ArrowUp": return Math.max(0, current - 1);
    case "ArrowLeft":
      if (row.open) return "toggle";
      return row.parent ? rows.findIndex((entry) => entry.path === row.parent) : current;
    case "ArrowRight":
      if (row.open === false) return "toggle";
      return row.size ? current + 1 : current;
    case " ":
    case "Enter": return row.size === undefined ? current : "toggle";
  }
}
