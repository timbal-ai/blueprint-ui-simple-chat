import { useState, type CSSProperties } from "react";

import { BlockStates } from "@/blocks/block-states";
import { ChartTitle } from "@/blocks/charts/chart-frame";
import type { BlockStateProps } from "@/blocks/state";
import { formatCompact, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Skeleton } from "@/ui/skeleton";

export interface BarListItem {
  id: string;
  label: string;
  value: number;
}

export interface BarListProps extends BlockStateProps {
  /** What is being broken down: "Runs by agent". */
  label: string;
  /** A heading drawn above the list: "Runs by agent". Leave it out when the region already has one. */
  title?: string;
  /** In any order; the list ranks them, largest first. */
  items: BarListItem[];
  formatValue?: (value: number) => string;
  /** Show each row's share of the total after its value. */
  share?: boolean;
  /** Makes a row a button: the page filters by it. */
  onSelect?: (id: string) => void;
  /** The row the page is filtered by. */
  selectedId?: string | null;
  /** Rows shown before "Show N more". */
  limit?: number;
}

/**
 * What a total is made of: a ranked list where each row is a name, its
 * value, and a bar of its share. Plain rows, no chart library; a row can be
 * pressed to filter the rest of the screen.
 *
 * @avoid A change over time: that is `TrendChart`. Two or more measures per
 *   category: that is `BarChart`, or a `DataTable`.
 * @example
 * <BarList
 *   label="Revenue by channel"
 *   items={channels.map((channel) => ({ id: channel.id, label: channel.name, value: channel.revenue }))}
 *   formatValue={formatUsd}
 *   share
 *   selectedId={channelId}
 *   onSelect={setChannelId}
 * />
 */
export function BarList({
  label,
  title,
  items,
  formatValue = formatCompact,
  share = false,
  onSelect,
  selectedId,
  limit = 6,
  loading,
  error,
  empty,
}: BarListProps) {
  const [expanded, setExpanded] = useState(false);
  const ranked = [...items].sort((a, b) => b.value - a.value);
  const largest = Math.max(...ranked.map((item) => item.value), 0);
  const total = ranked.reduce((sum, item) => sum + item.value, 0);
  const hidden = ranked.length - limit;
  const rows = expanded ? ranked : ranked.slice(0, limit);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {title ? <ChartTitle>{title}</ChartTitle> : null}
      <BlockStates
        loading={loading}
        error={error}
        empty={empty ?? { title: "No data for this period" }}
        isEmpty={items.length === 0}
        skeleton={
          <div className="flex flex-col gap-1">
            {Array.from({ length: Math.min(limit, 5) }, (_, index) => (
              <Skeleton key={index} className="h-8 w-full rounded-md" />
            ))}
          </div>
        }
      >
        <div data-slot="bar-list" className="flex flex-col gap-2">
          <ul aria-label={label} className="flex flex-col gap-1">
            {rows.map((item) => {
              const fill = {
                "--share": `${largest > 0 ? Math.max((item.value / largest) * 100, 1) : 0}%`,
              } as CSSProperties;
              const selected = item.id === selectedId;
              const content = (
                <>
                  <span
                    aria-hidden
                    style={fill}
                    className={cn(
                      "absolute inset-y-0 left-0 w-(--share) rounded-md",
                      selected ? "bg-brand/25" : "bg-brand/10",
                    )}
                  />
                  <span className="relative min-w-0 flex-1 truncate text-left text-ink">
                    {item.label}
                  </span>
                  <span className="relative shrink-0 text-ink tabular-nums">
                    {formatValue(item.value)}
                  </span>
                  {share ? (
                    <span className="relative w-12 shrink-0 text-right text-ink-tertiary tabular-nums">
                      {total > 0
                        ? formatPercent((item.value / total) * 100)
                        : "–"}
                    </span>
                  ) : null}
                </>
              );
              const face =
                "relative flex h-8 w-full items-center gap-3 rounded-md px-2.5 text-sm";
              return (
                <li key={item.id}>
                  {onSelect ? (
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onSelect(item.id)}
                      className={cn(
                        face,
                        "outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:bg-fill-hover focus-visible:shadow-(--shadow-focus)",
                      )}
                    >
                      {content}
                    </button>
                  ) : (
                    <div className={face}>{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
          {hidden > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              className="self-start"
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Show fewer" : `Show ${hidden} more`}
            </Button>
          ) : null}
        </div>
      </BlockStates>
    </div>
  );
}
