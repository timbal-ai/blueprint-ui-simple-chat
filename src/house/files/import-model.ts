import type { ColumnMap, ImportField, Sheet } from "@/house/data/csv";

export interface ImportColumn extends ImportField {
  suggest?: (value: string) => string | undefined;
}
export interface ImportReview {
  sheet: Sheet;
  fields: readonly ImportColumn[];
  columns: ColumnMap;
  skipped: ReadonlySet<number>;
  needed: string;
  exists?: (row: Record<string, string>) => boolean;
  update: boolean;
}

export function reviewImport({ sheet, fields, columns, skipped, needed, exists, update }: ImportReview) {
  const rows = sheet.rows.flatMap((cells, index) => {
    if (!cells.some(Boolean)) return [];
    const values: Record<string, string> = Object.fromEntries(
      fields.map((field) => {
        const col = columns[field.id];
        return [field.id, col == null ? "" : (cells[col] ?? "")];
      }),
    );
    const issues = fields.flatMap((field) => {
      const value = values[field.id];
      const message = value ? field.check?.(value) : field.required ? needed : undefined;
      return message ? [{ field, message, suggestion: field.suggest?.(value) }] : [];
    });
    const existing = !!exists?.(values);
    const excluded = skipped.has(index) || (existing && !update);
    const status: "new" | "existing" | "fix" | "skipped" = excluded
      ? "skipped"
      : issues.length
        ? "fix"
        : existing
          ? "existing"
          : "new";
    return [{ index, values, issues, existing, status, ready: !excluded && !issues.length }];
  });
  const summary = (["new", "existing", "fix", "skipped"] as const).map((key) => ({
    key,
    count: rows.filter((row) => row.status === key).length,
  }));
  const coverage = fields.map((field) => ({
    field,
    share: rows.length ? rows.filter((row) => row.values[field.id]).length / rows.length : 0,
  }));
  return { rows, summary, coverage, ready: rows.filter((row) => row.ready).map((row) => row.values) };
}

export function assignColumn(columns: ColumnMap, index: number, id?: string): ColumnMap {
  return Object.fromEntries(Object.entries(columns).map(([key, at]) => [key, key === id ? index : at === index ? null : at]));
}
