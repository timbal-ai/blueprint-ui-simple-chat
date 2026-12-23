import type { ChartArtifact, JsonArtifact, QuestionArtifact, QuestionOption, TableArtifact } from "@timbal-ai/timbal-react";

/**
 * What a tool hands over as an artifact, checked before it is drawn. The
 * runtime only checks that `type` is a string, so a missing `options`, `data`
 * or `rows`, or a field of the wrong kind, would throw while rendering. Each
 * kind is rebuilt from the fields it reads, so nothing unchecked reaches a
 * renderer.
 */

type Raw = Record<string, unknown>;

/** The kinds the thread draws as themselves. Any other is drawn as its data. */
export type DrawnArtifact = QuestionArtifact | ChartArtifact | TableArtifact | JsonArtifact;

const CHART_KINDS = new Set(["bar", "horizontalBar", "line", "area", "pie", "donut", "radial", "radar"]);

const isRecord = (value: unknown): value is Raw => typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown) => (typeof value === "string" ? value : undefined);
const records = (value: unknown): Raw[] => (Array.isArray(value) ? value.filter(isRecord) : []);
const texts = (value: unknown) => (Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === "string") : []);

function question(raw: Raw): QuestionArtifact | null {
  const options: QuestionOption[] = records(raw.options)
    .filter((option) => typeof option.label === "string" || typeof option.id === "string")
    .map((option, index) => ({
      id: typeof option.id === "string" && option.id ? option.id : `option-${index + 1}`,
      label: typeof option.label === "string" ? option.label : String(option.id),
      ...(typeof option.description === "string" ? { description: option.description } : null),
    }));
  if (options.length === 0) return null;
  // What an approval may add (`question.tsx`), each field checked. Who asks is never the agent's: no `overline`.
  const details = records(raw.details)
    .filter((row) => typeof row.label === "string" && (typeof row.value === "string" || typeof row.value === "number"))
    .map((row) => ({ label: row.label as string, value: String(row.value), mono: row.mono === true }));
  return {
    type: "question",
    options,
    prompt: text(raw.prompt),
    multi: raw.multi === true,
    ...(text(raw.title) ? { title: text(raw.title) } : null),
    ...(details.length ? { details } : null),
    ...(raw.risk === "high" || raw.risk === "low" ? { risk: raw.risk } : null),
    ...(text(raw.warning) ? { warning: text(raw.warning) } : null),
  } as QuestionArtifact;
}

function chart(raw: Raw): ChartArtifact | null {
  if (!Array.isArray(raw.data)) return null;
  const kind = text(raw.chartType);
  const series = records(raw.series)
    .filter((entry) => typeof entry.dataKey === "string")
    .map((entry) => ({ dataKey: entry.dataKey as string, label: text(entry.label) }));
  const dataKey = typeof raw.dataKey === "string" ? raw.dataKey : texts(raw.dataKey).length ? texts(raw.dataKey) : undefined;
  return {
    type: "chart",
    chartType: kind && CHART_KINDS.has(kind) ? (kind as ChartArtifact["chartType"]) : undefined,
    title: text(raw.title),
    description: text(raw.description),
    data: records(raw.data),
    xKey: text(raw.xKey),
    dataKey,
    series: series.length ? series : undefined,
    unit: text(raw.unit),
  } as ChartArtifact;
}

function table(raw: Raw): TableArtifact | null {
  if (!Array.isArray(raw.rows)) return null;
  const columns = records(raw.columns)
    .filter((column) => typeof column.key === "string")
    .map((column) => ({ key: column.key as string, label: text(column.label) }));
  return { type: "table", title: text(raw.title), columns: columns.length ? columns : undefined, rows: records(raw.rows) };
}

function json(raw: Raw): JsonArtifact {
  return { type: "json", title: text(raw.title), data: "data" in raw ? raw.data : raw };
}

/** The artifact as one of the kinds the thread draws, its fields checked, or `null` when it cannot be read as its type. */
export function checkedArtifact(raw: unknown): DrawnArtifact | null {
  if (!isRecord(raw)) return null;
  switch (raw.type) {
    case "question":
      return question(raw);
    case "chart":
      return chart(raw);
    case "table":
      return table(raw);
    case "json":
      return json(raw);
    default:
      return null;
  }
}

/** Anything the thread does not draw as itself (`html`, `ui`, an unknown type), shown as the data it is. */
export function asJson(raw: unknown): JsonArtifact {
  return isRecord(raw) ? json(raw) : { type: "json", data: raw };
}

/** An artifact that is not the shape its type promises, shown whole, as it came. */
export const asBroken = (raw: unknown): JsonArtifact => ({ type: "json", data: raw });
