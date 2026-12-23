export interface Reaction { emoji: string; count: number; mine?: boolean }

export function toggleReaction(reactions: readonly Reaction[], emoji: string): Reaction[] {
  if (!reactions.some(item => item.emoji === emoji)) return [...reactions, { emoji, count: 1, mine: true }];
  return reactions.map(item => item.emoji === emoji
    ? { emoji, count: item.count + (item.mine ? -1 : 1), mine: !item.mine } : item).filter(item => item.count > 0);
}

export function mentionAt(text: string, cursor: number) {
  const match = /(?:^|\s)@([^\s@]*)$/u.exec(text.slice(0, cursor));
  return match ? { start: cursor - match[1].length - 1, query: match[1].toLocaleLowerCase() } : null;
}

export function splitMentions(text: string, people: readonly string[]) {
  const names = [...people].filter(Boolean).sort((a, b) => b.length - a.length);
  const parts: { value: string; mention: boolean }[] = [];
  let from = 0;
  for (const match of text.matchAll(/(?<!\S)@/gu)) {
    const name = names.find(n => text.startsWith(n, match.index + 1) && !/[\p{L}\p{N}_]/u.test(text.charAt(match.index + 1 + n.length)));
    if (!name || match.index < from) continue;
    parts.push({ value: text.slice(from, match.index), mention: false }, { value: `@${name}`, mention: true });
    from = match.index + name.length + 1;
  }
  return [...parts, { value: text.slice(from), mention: false }];
}
