export function move(ids: string[], index: number, step: number) {
  const next = [...ids];
  const to = index + step;
  if (index >= 0 && index < ids.length && to >= 0 && to < ids.length) next.splice(to, 0, ...next.splice(index, 1));
  return next;
}

export function insert(ids: string[], id: string, limit: number, target?: string) {
  if (ids.includes(id) || ids.length > limit) return ids;
  if (ids.length < limit) return [...ids, id];
  return ids.map(current => current === target ? id : current);
}
