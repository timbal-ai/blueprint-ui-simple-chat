import { defaultArtifactRenderers, type ArtifactRendererProps, type ChartArtifact } from "@timbal-ai/timbal-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import { SeriesTooltip } from "@/blocks/charts/series-tooltip";
import { ChartContainer, ChartTooltip } from "@/ui/chart";
import { activeDotProps, axisProps, cursorProps, gridProps, seriesColor, swatch } from "@/blocks/charts/chart-parts";

const CARTESIAN = new Set(["bar", "horizontalBar", "line", "area"]);
const CURVES = { monotone: "monotone", linear: "linear", step: "step" } as const;

/**
 * Renders a `chart` artifact (what an agent returns from a charting tool) with
 * the same chart primitives, tokens and rules as the Reports screen: the
 * accent for the first series, greys and accent shades for the rest, lines
 * and flat fills, no gradients. Cartesian kinds are drawn here; pie, donut,
 * radial and radar fall through to the runtime's renderer.
 */
export function ChartArtifactView({ artifact }: ArtifactRendererProps<ChartArtifact>) {
  const kind = artifact.chartType ?? "bar";
  const { xKey, series } = resolveSeries(artifact);

  if (!CARTESIAN.has(kind) || series.length === 0) {
    const RuntimeChart = defaultArtifactRenderers.chart;
    return <RuntimeChart artifact={artifact} />;
  }

  const unit = artifact.unit ? ` ${artifact.unit}` : "";
  const formatValue = (value: number | string) =>
    `${typeof value === "number" ? value.toLocaleString() : value}${unit}`;
  // Straight segments unless the agent asks for a curve: the platform never smooths a line.
  const curve = CURVES[artifact.curve ?? "linear"];
  const stackId = artifact.stacked ? "stack" : undefined;
  const horizontal = kind === "horizontalBar";

  const tooltip = (
    <ChartTooltip
      cursor={kind === "bar" || horizontal ? { fill: "var(--fill-hover)" } : cursorProps}
      content={<SeriesTooltip format={formatValue} titleKey={xKey} />}
    />
  );
  const categoryAxis = horizontal ? (
    <YAxis type="category" dataKey={xKey} width="auto" {...axisProps} />
  ) : (
    <XAxis dataKey={xKey} minTickGap={24} {...axisProps} />
  );
  const valueAxis = horizontal ? (
    <XAxis type="number" tickFormatter={formatValue} tickCount={4} {...axisProps} />
  ) : (
    <YAxis width="auto" tickFormatter={formatValue} tickCount={4} {...axisProps} />
  );
  const grid = <CartesianGrid {...gridProps} vertical={horizontal} horizontal={!horizontal} />;
  const margin = { top: 8, right: 12, bottom: 0, left: 4 };

  return (
    <figure className="my-3 overflow-hidden rounded-xl bg-card text-sm shadow-(--shadow-surface)">
      {artifact.title || artifact.description || series.length > 1 ? (
        <figcaption className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-4 pt-3.5">
          <div className="min-w-0">
            {artifact.title ? <p className="font-medium text-ink">{artifact.title}</p> : null}
            {artifact.description ? <p className="text-xs text-ink-tertiary">{artifact.description}</p> : null}
          </div>
          {series.length > 1 || artifact.legend ? (
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-tertiary">
              {series.map((item) => (
                <li key={item.dataKey} className="flex items-center gap-1.5">
                  <span className="size-2 rounded-[4px] bg-(--swatch)" style={swatch(item.color)} />
                  {item.label}
                </li>
              ))}
            </ul>
          ) : null}
        </figcaption>
      ) : null}

      <ChartContainer className="aspect-auto h-56 w-full px-2 pt-3 pb-2">
        {kind === "line" ? (
          <LineChart data={artifact.data} margin={margin} accessibilityLayer>
            {grid}
            {categoryAxis}
            {valueAxis}
            {tooltip}
            {series.map((item) => (
              <Line
                key={item.dataKey}
                dataKey={item.dataKey}
                name={item.label}
                type={curve}
                stroke={item.color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                dot={artifact.dots ? { r: 2.5, fill: item.color, strokeWidth: 0 } : false}
                activeDot={activeDotProps}
              />
            ))}
          </LineChart>
        ) : kind === "area" ? (
          <AreaChart data={artifact.data} margin={margin} accessibilityLayer>
            {grid}
            {categoryAxis}
            {valueAxis}
            {tooltip}
            {series.map((item) => (
              <Area
                key={item.dataKey}
                dataKey={item.dataKey}
                name={item.label}
                type={curve}
                stackId={stackId}
                stroke={item.color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                fill={item.color}
                fillOpacity={stackId ? 0.85 : 0.16}
                dot={artifact.dots ? { r: 2.5, fill: item.color, strokeWidth: 0 } : false}
                activeDot={activeDotProps}
              />
            ))}
          </AreaChart>
        ) : (
          <BarChart
            data={artifact.data}
            margin={margin}
            layout={horizontal ? "vertical" : "horizontal"}
            barCategoryGap="28%"
            accessibilityLayer
          >
            {grid}
            {categoryAxis}
            {valueAxis}
            {tooltip}
            {series.map((item) => {
              // Rounded only at the end that carries the value; stacked bars stay square.
              const radius: [number, number, number, number] = stackId
                ? [0, 0, 0, 0]
                : horizontal
                  ? [0, 2.5, 2.5, 0]
                  : [2.5, 2.5, 0, 0];
              return (
                <Bar
                  key={item.dataKey}
                  dataKey={item.dataKey}
                  name={item.label}
                  stackId={stackId}
                  fill={item.color}
                  radius={radius}
                  maxBarSize={56}
                />
              );
            })}
          </BarChart>
        )}
      </ChartContainer>
    </figure>
  );
}

/** The category key and the series to draw, from whichever fields the artifact filled in. */
function resolveSeries(artifact: ChartArtifact) {
  const sample = artifact.data[0] ?? {};
  const keys = Object.keys(sample);
  const xKey = artifact.xKey ?? keys.find((key) => typeof sample[key] === "string") ?? keys[0];

  const declared =
    artifact.series ??
    (artifact.dataKey === undefined
      ? keys.filter((key) => key !== xKey && typeof sample[key] === "number")
      : [artifact.dataKey].flat()
    ).map((dataKey) => ({ dataKey, label: undefined, color: undefined }));

  const series = declared.map((item, index) => ({
    dataKey: item.dataKey,
    label: item.label ?? item.dataKey,
    color: item.color ?? seriesColor(index),
  }));
  return { xKey, series };
}
