import { RecordLink } from "@/lib/record-link";
import { StatusBadge } from "@/house/state/status-badge";
import { Avatar } from "@/stacks/ui/avatar";
import { clock, dateTime, time } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { newest, type Timed } from "./model";

export interface Outcome extends Timed {
  revision?: string;
  resolution?: string;
  reference: string;
  author: string;
  place: string;
  durationMs: number;
  status: "done" | "failed" | "reversed";
}
export interface OutcomeRowsProps {
  /** Link the operation name in both compact and full rows. */
  rowHref?: (row: Outcome) => string;
  items: readonly Outcome[];
  compact?: boolean;
  sameDay?: boolean;
}

export function OutcomeRows({ rowHref, items, compact, sameDay }: OutcomeRowsProps) {
  const name = (row: Outcome) => rowHref ? <RecordLink to={rowHref(row)} className="hover:underline">{row.label}</RecordLink> : row.label;
  const say = words.work.delivery.log;
  if (!items.length) return <PanelEmpty>{say.empty}</PanelEmpty>;
  return (
    <ol className="px-4">
      {newest(items).map((row) =>
        compact ? (
          <li key={row.id} className="flex flex-wrap justify-between gap-2 py-1 text-xs">
            <span>
              <code className="text-ink-secondary">{row.reference}</code> ·{" "}
              <span className="text-sm font-medium">{name(row)}</span>
            </span>
            <span>
              {row.resolution ?? say[row.status]} · {dateTime(row.at)}
            </span>
          </li>
        ) : (
          <li key={row.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
            <div className="flex w-full items-center gap-3 @xl:flex-1">
              <Avatar name={row.author} size="sm" />
              <div>
                <p className="text-sm font-medium">{name(row)}</p>
                <p className="text-xs text-ink-secondary">
                  <code>{row.reference}</code> · {row.author}
                </p>
              </div>
            </div>
            <div className="flex-1 text-xs text-ink-secondary @xl:w-1/4 @xl:flex-none">
              {row.place}
              <p>{row.revision}</p>
            </div>
            <span className="text-right text-xs text-ink-secondary @xl:w-16">{clock(row.durationMs)}</span>
            <div className="text-right text-xs @xl:w-24">
              <time dateTime={row.at}>{sameDay ? time(row.at) : dateTime(row.at)}</time>
              {row.status !== "done" && (
                <div>
                  <StatusBadge tone={row.status === "failed" && !row.resolution ? "warning" : "neutral"}>
                    {row.resolution ?? say[row.status]}
                  </StatusBadge>
                </div>
              )}
            </div>
          </li>
        ),
      )}
    </ol>
  );
}
