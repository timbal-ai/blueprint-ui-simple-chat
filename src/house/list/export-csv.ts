/** One column of the file: its heading and what a row says in it, as plain text or a number. */
export interface CsvColumn<T> {
  header: string;
  value: (row: T) => string | number | null | undefined;
}

/** A cell, quoted. A text that a spreadsheet would run as a formula is kept as text. */
function cell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
  const text = /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${text.replace(/"/g, '""')}"`;
}

export function toCsv<T>(rows: readonly T[], columns: readonly CsvColumn<T>[]): string {
  return [columns.map((column) => cell(column.header)), ...rows.map((row) => columns.map((column) => cell(column.value(row))))]
    .map((line) => line.join(","))
    .join("\r\n");
}

/** Saves the rows a list shows as a CSV, from a click. The mark at the start keeps the accents in Excel. */
export function exportCsv<T>(name: string, rows: readonly T[], columns: readonly CsvColumn<T>[]): void {
  const href = URL.createObjectURL(new Blob(["\ufeff", toCsv(rows, columns)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = href;
  link.download = `${name}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
