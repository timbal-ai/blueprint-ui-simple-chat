export function canInvite(email: string, existing: readonly string[], available: number) {
  const key = email.trim().toLowerCase();
  return available > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(key) && !existing.some((e) => e.trim().toLowerCase() === key);
}
export function reportPath<T extends { id: string; manager?: string }>(people: readonly T[], id: string) {
  const seen = new Set<string>(),
    path: T[] = [];
  let person = people.find((p) => p.id === id);
  while (person && !seen.has(person.id)) {
    seen.add(person.id);
    path.unshift(person);
    const manager = person.manager;
    person = people.find((p) => p.id === manager);
  }
  return path;
}
export function filterCounts<T>(items: readonly T[], all: string, key: (item: T) => string) {
  const counts = new Map<string, number>();
  for (const item of items) {
    const name = key(item);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [{ id: "", label: all, count: items.length }, ...Array.from(counts, ([id, count]) => ({ id, label: id, count }))];
}
