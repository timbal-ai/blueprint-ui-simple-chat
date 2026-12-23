import { LOCALE } from "@/house/format";

export interface OrgPerson {
  id: string;
  name: string;
  role: string;
  reports?: readonly OrgPerson[];
}

/** Name matches precede roles so a title never masks a person further down. */
export function reportingLine(people: readonly OrgPerson[], search: string): string[] {
  const query = search.trim().toLocaleLowerCase(LOCALE);
  if (!query) return [];
  function visit(nodes: readonly OrgPerson[], field: "name" | "role"): string[] {
    for (const node of nodes) {
      if (node[field].toLocaleLowerCase(LOCALE).includes(query)) return [node.id];
      const below = visit(node.reports ?? [], field);
      if (below.length) return [node.id, ...below];
    }
    return [];
  }
  const names = visit(people, "name");
  return names.length ? names : visit(people, "role");
}

export function branches(nodes: readonly OrgPerson[]): string[] {
  return nodes.flatMap((n) => (n.reports?.length ? [n.id, ...branches(n.reports)] : []));
}
