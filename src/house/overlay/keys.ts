export interface Shortcut { label: string; keys: readonly string[]; keywords?: readonly string[] }
export interface ShortcutGroup { label: string; items: readonly Shortcut[] }

/** Each entry is one chord; several chords form a sequence. */
export function chord(key: string, mac: boolean) {
  const symbols: Record<string, string> = mac
    ? { mod: "⌘", alt: "⌥", shift: "⇧", ctrl: "⌃" }
    : { mod: "Ctrl", alt: "Alt", shift: "Shift", ctrl: "Ctrl" };
  return key.split("+").map(part => symbols[part.toLowerCase()] ?? part.toUpperCase());
}

export function matchingKeys(groups: readonly ShortcutGroup[], search: string, mac: boolean) {
  const term = search.trim().toLocaleLowerCase();
  return groups.map(group => ({
    ...group,
    items: group.items.filter(item => [group.label, item.label, ...(item.keywords ?? []),
      ...item.keys.map(key => chord(key, mac).join("+"))].some(value => value.toLocaleLowerCase().includes(term))),
  })).filter(group => group.items.length);
}

export function matchesKey(key: string, event: KeyboardEvent, mac: boolean) {
  const parts = key.toLowerCase().split("+");
  const last = parts.pop();
  return last === event.key.toLowerCase() && event.metaKey === (mac && parts.includes("mod"))
    && event.ctrlKey === (parts.includes("ctrl") || (!mac && parts.includes("mod")))
    && event.altKey === parts.includes("alt") && (last === "?" || event.shiftKey === parts.includes("shift"));
}
