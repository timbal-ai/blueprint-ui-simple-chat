import type { CSSProperties } from "react";

/**
 * What every chart in the app shares, so a chart in a report and a chart an
 * agent draws in the thread read as the same instrument. The rules are the
 * platform's (`packages/chat/src/ui/chart`):
 *
 * - One accent for what the chart is about, grey for what it is compared with.
 *   More series alternate accent shades and greys. Never a rainbow.
 * - Lines and flat fills. No gradients.
 * - Bare axes (labels, no rules or tick marks) and horizontal hairlines only.
 */
export const axisProps = { tickLine: false, axisLine: false, tickMargin: 8 } as const;

export const gridProps = { vertical: false, stroke: "var(--hairline)" } as const;

/** The dotted guide that follows the pointer across a line chart. */
export const cursorProps = { stroke: "var(--ink-disabled)", strokeDasharray: "2 3" } as const;

/** The point under the pointer: a dot of the series colour ringed by the surface. */
export const activeDotProps = { r: 4.5, stroke: "var(--card)", strokeWidth: 2 } as const;

/** What the chart is about. */
export const ACCENT = "var(--chart-1)";
/** What it is compared with: a previous period, a baseline. */
export const CONTEXT = "var(--chart-context)";

/** Series colour by position: `--chart-1` … `--chart-6`, then around again. */
export const seriesColor = (index: number) => `var(--chart-${(index % 6) + 1})`;

/**
 * A legend or tooltip swatch takes its series colour through `--swatch`, so
 * the colour stays a token reference (`var(--chart-N)`) read by a utility
 * (`bg-(--swatch)`) instead of an inline colour.
 */
export const swatch = (color: string | undefined) => ({ "--swatch": color ?? CONTEXT }) as CSSProperties;
