export function fold(text: string) {
  return text.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function checkState(ids: readonly string[], selected: readonly string[]) {
  const active = new Set(selected);
  const count = ids.filter(id => active.has(id)).length;
  return { count, checked: count === 0 ? false : count === ids.length ? true : "mixed" as const };
}

export function setChecked(value: readonly string[], ids: readonly string[], on: boolean) {
  const next = new Set(value);
  for (const id of ids) {
    if (on) next.add(id);
    else next.delete(id);
  }
  return [...next];
}

export interface CheckNode {
  id: string;
  label: string;
  children?: readonly CheckNode[];
}

/** Only leaves are stored. An empty collection is not a selectable leaf. */
export function leaves(nodes: readonly CheckNode[]): string[] {
  return nodes.flatMap(node => node.children ? leaves(node.children) : [node.id]);
}

export function normalizeHex(text: string) {
  const digits = text.trim().replace(/^#/, "");
  return /^[a-f0-9]{6}$/i.test(digits) ? `#${digits.toUpperCase()}` : undefined;
}

export function fromHex(text: string) {
  const hex = normalizeHex(text);
  if (!hex) return;
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const v = Math.max(r, g, b);
  const span = v - Math.min(r, g, b);
  const sector = !span ? 0 : v === r ? (g - b) / span : v === g ? 2 + (b - r) / span : 4 + (r - g) / span;
  return { h: (sector * 60 + 360) % 360, s: v ? span / v : 0, v };
}

export function toHex({ h, s, v }: { h: number; s: number; v: number }) {
  const channels = [5, 3, 1].map(offset => {
    const t = (offset + h / 60) % 6;
    const channel = v * (1 - s * Math.max(0, Math.min(t, 4 - t, 1)));
    return Math.round(channel * 255).toString(16).padStart(2, "0");
  });
  return `#${channels.join("").toUpperCase()}`;
}
