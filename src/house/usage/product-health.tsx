import { BlockHeader } from "@/house/layout/block-header";
import { GlyphButton } from "@/house/controls/glyph-button";
import { useState } from "react";
import { DualLineChart, type DualLineChartProps } from "@/house/charts/dual-line-chart";
import { LabeledLines, type LabeledLinesProps } from "@/house/charts/labeled-lines";
import { KpiCard, type KpiCardProps } from "@/house/charts/kpi-card";

import { Select } from "@/house/controls/select";
import { InfoTip } from "@/house/layout/info-tip";
import { Download, Gauge, Plug, Users, Target } from "@/house/icons";
import { exportCsv } from "@/house/list/export-csv";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import type { FigureProps } from "./figure";

interface Span {
  range: string;
  hint: string;
}
type Signal = KpiCardProps & { hint: string };
type Series = { label: string; values: readonly (number | null | undefined)[] };

function Tools({
  title,
  hint,
  labels,
  series,
  ranges,
  range,
  onChange,
}: {
  title: string;
  hint: string;
  labels: readonly string[];
  series: readonly Series[];
  ranges?: readonly Span[];
  range?: string;
  onChange?: (value: string) => void;
}) {
  const t = words.work.usage.reports;
  return (
    <div className="flex items-center justify-end gap-2">
      <InfoTip label={title} className="max-sm:size-11">
        {hint}
      </InfoTip>
      {ranges && onChange && (
        <Select
          className="w-28 max-sm:*:min-h-11"
          size="sm"
          aria-label={t.period}
          options={ranges.map((s) => ({ label: s.range, value: s.range }))}
          value={range ?? ""}
          onValueChange={onChange}
        />
      )}
      <GlyphButton
        size="sm"
        label={`${t.download} · ${title}`}
        onClick={() =>
          exportCsv(
            title,
            labels.map((_, i) => i),
            [
              { header: t.date, value: (i) => labels[i] },
              ...series.map((s) => ({ header: s.label, value: (i: number) => s.values[i] })),
            ],
          )
        }
      >
        <Download />
      </GlyphButton>
    </div>
  );
}

export function ProductHealth({
  label,
  subtitle,
  traffic,
  adoption,
  activity,
  metrics,
  className,
}: FigureProps & {
  subtitle: string;
  traffic: readonly (DualLineChartProps & Span)[];
  adoption: readonly (LabeledLinesProps & Span)[];
  activity: Signal;
  metrics: readonly Signal[];
}) {
  const [span, set] = useState("");
  const [window, change] = useState("");
  const service = traffic.find((t) => t.range === span) ?? traffic[0];
  const usage = adoption.find((t) => t.range === window) ?? adoption[0];
  const tools = (s: Signal) => (
    <Tools
      title={s.title}
      hint={s.hint}
      labels={s.points.map((p) => p.label)}
      series={[{ label: s.title, values: s.points.map((p) => p.value) }]}
    />
  );
  return (
    <section
      className={cn(
        "@container w-full min-w-0 space-y-4 text-body text-ink [&_.chart-card>div:first-child]:gap-2 max-sm:[&_.chart-card_h2]:whitespace-normal max-sm:[&_.chart-card>div:first-child>div:has(h2)]:basis-36 [&_.chart-figure]:text-2xl! [&_.chart-change]:text-xs [&_.chart-figure+p]:text-xs",
        className,
      )}
    >
      <BlockHeader title={label} line={subtitle} />
      <div className="grid gap-4 @4xl:grid-cols-3">
        <div className="min-w-0 @4xl:col-span-2 [&>section]:h-full max-sm:[&>section>div:first-child]:flex-wrap max-sm:[&>section>div:first-child]:gap-2 max-sm:[&_.truncate]:whitespace-normal">
          {service ? (
            <DualLineChart
              key={service.range}
              {...service}
              titleMark={<Gauge aria-hidden className="mt-1 size-4 shrink-0 text-ink-secondary" />}
              actions={<Tools {...service} series={[service.left, service.right]} ranges={traffic} onChange={set} />}
            />
          ) : (
            words.work.usage.common.none
          )}
        </div>
        <KpiCard
          titleMark={<Users aria-hidden className="mt-1 size-4 shrink-0 text-ink-secondary" />}
          {...activity}
          actions={tools(activity)}
          traceHeight={202}
        />
        <div className="min-w-0 @4xl:col-span-2 [&>section]:h-full max-sm:[&>section>div:first-child]:flex-wrap max-sm:[&>section>div:first-child]:gap-2 max-sm:[&_.truncate]:whitespace-normal">
          {usage ? (
            <LabeledLines
              titleMark={<Plug aria-hidden className="mt-1 size-4 shrink-0 text-ink-secondary" />}
              key={usage.range}
              {...usage}
              controls={<Tools {...usage} ranges={adoption} onChange={change} />}
            />
          ) : (
            words.work.usage.common.none
          )}
        </div>
        <div className="grid min-w-0 gap-4">
          {metrics.map((m) => (
            <KpiCard
              titleMark={<Target aria-hidden className="mt-1 size-4 shrink-0 text-ink-secondary" />}
              key={m.title}
              {...m}
              actions={tools(m)}
              size="small"
              traceHeight={54}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
