import type { ReactNode } from "react";
import type { ArtifactRendererProps, ChartArtifact, JsonArtifact, TableArtifact } from "@timbal-ai/timbal-react";

import { words } from "@/house/locale";
import { DataTable } from "@/house/controls/data-table";
import { DonutChart } from "@/stacks/ui/donut-chart";
import { GroupedBar } from "@/stacks/ui/grouped-bar";
import { JsonViewer, type JsonValue } from "@/house/controls/json-viewer";
import { MultiLine } from "@/house/controls/multi-line";

/** `weekly_total` and `weeklyTotal` both read as "Weekly total". */
function labelOf(key: string) {
  const words = key
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const number = new Intl.NumberFormat(words.intl, { maximumFractionDigits: 2 });

/** A chart's rows as the labels along its axis and one list of numbers per series. */
function plotOf(artifact: ChartArtifact) {
  const first = artifact.data[0] ?? {};
  const xKey = artifact.xKey ?? Object.keys(first).find((key) => typeof first[key] !== "number");
  const named = artifact.series?.map((entry) => ({ key: entry.dataKey, label: entry.label ?? labelOf(entry.dataKey) }));
  const keys = Array.isArray(artifact.dataKey) ? artifact.dataKey : artifact.dataKey ? [artifact.dataKey] : Object.keys(first).filter((key) => key !== xKey && typeof first[key] === "number");
  const series = (named ?? keys.map((key) => ({ key, label: labelOf(key) }))).map((entry) => ({
    ...entry,
    values: artifact.data.map((row) => (typeof row[entry.key] === "number" ? (row[entry.key] as number) : Number(row[entry.key]) || 0)),
  }));
  return { labels: artifact.data.map((row, index) => String(xKey ? (row[xKey] ?? index + 1) : index + 1)), series };
}

/** The caption and the frame of a piece that draws neither. */
function Figure({ title, description, children }: { title?: string; description?: string; children: ReactNode }) {
  return (
    <figure className="my-1 flex min-w-0 flex-col gap-3 rounded-2xl border border-hairline bg-card p-4">
      {title || description ? (
        <figcaption className="flex flex-col">
          {title ? <span className="text-sm font-medium text-ink">{title}</span> : null}
          {description ? <span className="text-xs text-ink-tertiary">{description}</span> : null}
        </figcaption>
      ) : null}
      {children}
    </figure>
  );
}

/**
 * A `chart` artifact: bars as `GroupedBar`,
 * lines and areas as `MultiLine`, a pie or a donut as `DonutChart`. A kind
 * they do not cover (a radar), or a chart with nothing to plot, is shown as
 * its data.
 */
export function ChartArtifactRenderer({ artifact }: ArtifactRendererProps<ChartArtifact>) {
  const kind = artifact.chartType ?? "bar";
  const { labels, series } = plotOf(artifact);
  const format = (value: number) => (artifact.unit ? `${number.format(value)} ${artifact.unit}` : number.format(value));
  const asData = <JsonArtifactRenderer artifact={{ type: "json", title: artifact.title, data: artifact.data }} />;
  if (labels.length === 0 || series.length === 0) return asData;

  if (kind === "bar" || kind === "horizontalBar") {
    return (
      <Figure title={artifact.title} description={artifact.description}>
        <GroupedBar
          categories={labels}
          series={series.map((entry) => ({ name: entry.label, values: entry.values }))}
          orientation={kind === "horizontalBar" ? "horizontal" : "vertical"}
          format={format}
          label={artifact.title}
          legend={series.length > 1}
        />
      </Figure>
    );
  }
  if (kind === "line" || kind === "area") {
    return (
      <MultiLine
        title={artifact.title}
        description={artifact.description}
        labels={labels}
        series={series.map((entry) => ({ id: entry.key, label: entry.label, values: entry.values }))}
        format={format}
        className="my-1 max-w-none!"
      />
    );
  }
  if (kind === "pie" || kind === "donut" || kind === "radial") {
    return (
      <DonutChart
        title={artifact.title}
        description={artifact.description}
        slices={labels.map((label, index) => ({ label, value: series[0].values[index] }))}
        format={format}
        className="my-1"
      />
    );
  }
  return asData;
}

type Row = Record<string, unknown> & { __row: string };

const cellOf = (value: unknown): ReactNode => (value === null || value === undefined ? "" : typeof value === "number" ? number.format(value) : typeof value === "object" ? JSON.stringify(value) : String(value));

/** Sortable columns, numbers set right, a pager past eight rows. */
export function TableArtifactRenderer({ artifact }: ArtifactRendererProps<TableArtifact>) {
  const first = artifact.rows[0] ?? {};
  const columns = artifact.columns ?? Object.keys(first).map((key) => ({ key, label: undefined as string | undefined }));
  const rows: Row[] = artifact.rows.map((row, index) => ({ ...row, __row: String(index) }));
  return (
    <figure className="my-1 flex min-w-0 flex-col gap-2">
      {artifact.title ? <figcaption className="text-sm font-medium text-ink">{artifact.title}</figcaption> : null}
      <DataTable<Row>
        label={artifact.title}
        density="compact"
        columns={columns.map((column) => ({
          id: column.key,
          header: column.label ?? labelOf(column.key),
          numeric: typeof first[column.key] === "number",
          cell: (row) => cellOf(row[column.key]),
          sortValue: (row) => (typeof row[column.key] === "number" ? (row[column.key] as number) : String(row[column.key] ?? "")),
        }))}
        rows={rows}
        getRowId={(row) => row.__row}
        pageSize={rows.length > 8 ? 8 : undefined}
        className="max-w-none!"
      />
    </figure>
  );
}

/** A `json` artifact: collapsible, searchable by key. */
export function JsonArtifactRenderer({ artifact }: ArtifactRendererProps<JsonArtifact>) {
  return <JsonViewer data={artifact.data as JsonValue} title={artifact.title} maxHeight={320} className="my-1 max-w-none!" />;
}
