import { parseCsv } from "@/house/data/csv";
import { fold } from "@/house/list/table-filter";

export interface ProjectTask {
  title: string;
  owner?: string;
  due?: string;
}
export function projectCsv(source: string): ProjectTask[] {
  const { headers, rows } = parseCsv(source);
  const column = (pattern: RegExp) => headers.findIndex((h) => pattern.test(fold(h.trim())));
  const title = column(/^(title|task|titulo|tarea)$/);
  const owner = column(/^(owner|responsable)$/);
  const due = column(/^(due|fecha)$/);
  if (title < 0 || !rows.length || rows.some((r) => !r[title]?.trim())) return [];
  return rows.map((r) => ({ title: r[title].trim(), owner: r[owner], due: r[due] }));
}

export interface SearchDocument {
  id: string;
  title: string;
  body: string;
  owner: string;
  kind: string;
  date: string;
  archived?: boolean;
}
export function documentMatches(docs: SearchDocument[], query: string, kind: string, archive: boolean, since: string) {
  const terms = fold(query).split(/\s+/).filter(Boolean);
  const hits = (d: SearchDocument) => terms.filter((term) => fold([d.title, d.body, d.owner].join(" ")).includes(term));
  const text = docs.filter((d) => hits(d).length === terms.length);
  const visible = text.filter((d) => archive || !d.archived);
  const typed = visible.filter((d) => !kind || d.kind === kind);
  const results = typed.filter((d) => d.date >= since);
  const related = docs
    .filter((d) => !d.archived && hits(d).length > 0 && hits(d).length < terms.length)
    .sort((a, b) => Number(b.kind === kind) - Number(a.kind === kind) || hits(b).length - hits(a).length)
    .slice(0, 3);
  return { text, visible, typed, results, related, hits };
}
