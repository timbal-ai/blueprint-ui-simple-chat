import { clock, dateTime, time } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { newest, type Timed } from "./model";

export interface Outcome extends Timed {
  reference: string;
  author: string;
  place: string;
  durationMs: number;
  status: "done" | "failed" | "reversed";
}
export interface OutcomeRowsProps {
  items: readonly Outcome[];
  sameDay?: boolean;
}

export function OutcomeRows({ items, sameDay }: OutcomeRowsProps) {
  const say = words.work.delivery.log;
  if (!items.length) return <PanelEmpty>{say.empty}</PanelEmpty>;
  return (
    <ol className="divide-y divide-hairline px-4">
      {newest(items).map(row => (
        <li key={row.id} className="flex flex-col gap-x-4 gap-y-1 py-3 @lg:flex-row @lg:items-center">
          <div className="min-w-0 flex-1">
            <p className="font-medium">{row.label}</p>
            <p className="text-xs text-ink-secondary"><code>{row.reference}</code> · {row.author} · {row.place}</p>
          </div>
          <div className="flex items-center gap-3 text-xs text-ink-secondary">
            <span className={row.status === "failed" ? "text-destructive" : row.status === "reversed" ? "text-(--tone-warning-fg)" : undefined}>{say[row.status]}</span>
            <span className="ml-auto @lg:w-14 @lg:text-right">{clock(row.durationMs)}</span>
            <time dateTime={row.at}>{sameDay ? time(row.at) : dateTime(row.at)}</time>
          </div>
        </li>
      ))}
    </ol>
  );
}

