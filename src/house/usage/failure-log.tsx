import { GlyphButton } from "@/house/controls/glyph-button";
import { ChevronDown, ChevronUp } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { RecordLink } from "@/lib/record-link";
import { useBlockFilters } from "@/house/list/use-block-filters";
import { SegmentedControl } from "@/house/controls/segmented-control";

import { num, time, minorCurrency, clock } from "@/house/format";
import { words } from "@/house/locale";
import { Figure, type FigureProps } from "./figure";

export type Outcome = { id: string; label: string; at: string; steps?: number; durationMs?: number; cost?: number } & (
  { failed: true; reason: string } | { failed: false }
);

export interface FailureFilters { status: "failed" | "all"; expanded: boolean }
export interface FailureLogProps extends FigureProps {
  entries: readonly Outcome[];
  subject: string;
  currency?: string;
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  /** Open the outcome from either layout. */
  rowHref?: (row: Outcome) => string;
  /** Keep the status and expanded list in the address. */
  filters?: FailureFilters;
  /** Receive the updated list view. */
  onFiltersChange?: (next: FailureFilters) => void;
}
export function FailureLog({
  rowHref, filters, onFiltersChange,
  entries,
  subject,
  currency,
  ...props
}: FailureLogProps) {
  const { outcomes: say, common } = words.work.usage;
  const [{ status: filter, expanded: all }, update] = useBlockFilters<FailureFilters>({ status: "failed", expanded: false }, filters, onFiltersChange);
  const name = (row: Outcome) => rowHref ? <RecordLink to={rowHref(row)} className="hover:underline">{row.label}</RecordLink> : row.label;
  const t = words.work.usage.reports;
  const failed = entries.filter((e) => e.failed);
  const reasons = new Map<string, number>();
  for (const row of failed) if (row.failed) reasons.set(row.reason, (reasons.get(row.reason) ?? 0) + 1);
  const { format } = minorCurrency(currency);
  const metrics = (row: Outcome) => [
    num(row.steps),
    row.durationMs === undefined ? num(null) : clock(row.durationMs),
    row.cost === undefined ? num(null) : format(row.cost),
  ];
  const hasMetrics = entries.some((e) => e.cost !== undefined || e.durationMs !== undefined || e.steps !== undefined);
  const filtered = entries.filter((entry) => filter === "all" || entry.failed);
  const shown = all ? filtered : filtered.slice(0, 6);
  const status = (item: Outcome) =>
    item.failed ? (
      <StatusBadge tone="warning">{say.failed}</StatusBadge>
    ) : (
      <StatusBadge progress="complete">{say.success}</StatusBadge>
    );
  return (
    <Figure
      {...props}
      action={
        <SegmentedControl
          className="max-sm:h-13 max-sm:*:min-h-11 max-sm:*:min-w-11"
          aria-label={say.status}
          value={filter}
          onValueChange={(v) => {
            update({ status: v === "all" ? "all" : "failed", expanded: false });
          }}
          options={[
            { value: "all", label: common.all },
            { value: "failed", label: `${say.failed} (${num(failed.length)})` },
          ]}
        />
      }
    >
      <div className="grid gap-4 @xl:grid-cols-3">
        <div className="text-ink-secondary">
          <span className="text-2xl font-medium text-ink">{num(failed.length)}</span> {say.failed} · {num(entries.length)}{" "}
          {common.total}
        </div>
        {!!failed.length && (
          <div>
            <p className="mb-1 text-xs text-ink-secondary">{t.reasons}</p>
            {[...reasons]
              .sort((a, b) => b[1] - a[1])
              .map(([reason, n]) => (
                <p key={reason} className="flex justify-between gap-3 py-0.5">
                  {reason}
                  <span>{num(n)}</span>
                </p>
              ))}
          </div>
        )}
      </div>
      {!shown.length ? (
        entries.length ? (
          say.none
        ) : (
          common.none
        )
      ) : (
        <>
          <table className="hidden w-full text-left @xl:table">
            <thead>
              <tr>
                {[say.time, subject, say.reason, ...(hasMetrics ? [t.steps, t.duration, t.cost] : []), say.status].map((name) => (
                  <th scope="col" className="pb-2 pr-3 text-xs font-medium text-ink-secondary" key={name}>
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((item) => (
                <tr key={item.id} className="border-t border-hairline">
                  <td className="py-3 pr-3 whitespace-nowrap">{time(item.at)}</td>
                  <th scope="row" className="pr-3 text-sm font-medium">
                    {name(item)}
                    <span className="block text-xs font-normal text-ink-secondary">{item.id}</span>
                  </th>

                  <td>{item.failed ? item.reason : null}</td>
                  {hasMetrics &&
                    metrics(item).map((v, i) => (
                      <td className="pr-3" key={i}>
                        {v}
                      </td>
                    ))}
                  <td>{status(item)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="divide-y divide-hairline @xl:hidden">
            {shown.map((item) => (
              <li key={item.id} className="space-y-1 py-3">
                <p className="flex justify-between gap-2">
                  <span className="text-sm font-medium">
                    {name(item)}
                    <span className="block text-xs font-normal text-ink-secondary">{item.id}</span>
                  </span>
                  {status(item)}
                </p>
                {hasMetrics && (
                  <p>
                    {metrics(item)
                      .map((v, i) => `${[t.steps, t.duration, t.cost][i]}: ${v}`)
                      .join(" · ")}
                  </p>
                )}
                {item.failed && <p>{item.reason}</p>}
                <p className="text-xs text-ink-secondary">{time(item.at)}</p>
              </li>
            ))}
          </ul>
          {filtered.length > 6 && (
            <GlyphButton
              className="mx-auto flex"
              label={all ? t.less : `${t.more} (${num(filtered.length)})`}
              aria-expanded={all}
              onClick={() => update({ expanded: !all })}
            >
              {all ? <ChevronUp /> : <ChevronDown />}
            </GlyphButton>
          )}
        </>
      )}
    </Figure>
  );
}
