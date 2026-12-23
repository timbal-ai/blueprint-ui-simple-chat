import { StatusBadge } from "@/house/state/status-badge";
import { Rocket } from "@/house/icons";
import { useBlockFilters } from "@/house/list/use-block-filters";
import { ExpandRows } from "./frame";
import { words } from "@/house/locale";
import { newest } from "./model";
import { Frame } from "./frame";
import { OutcomeRows, type OutcomeRowsProps } from "./outcome-log";

export type { Outcome } from "./outcome-log";
export interface HistoryFilters { expanded: boolean }
export interface OperationHistoryProps extends OutcomeRowsProps {
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  /** Each operation's own page. */
  rowHref?: OutcomeRowsProps["rowHref"];
  /** Keep older operations visible after returning from one. */
  filters?: HistoryFilters;
  /** Receive the expanded or limited view. */
  onFiltersChange?: (next: HistoryFilters) => void;
  label: string;
  summary?: string;
  detail?: string;
  limit?: number;
  className?: string;
}

export function OperationHistory({ page, filters, onFiltersChange, label, className, summary, detail, limit, items, ...props }: OperationHistoryProps) {
  const [{ expanded: all }, update] = useBlockFilters({ expanded: false }, filters, onFiltersChange);
  const say = words.work.delivery.report;
  return (
    <Frame page={page}
      mark={<Rocket />}
      title={label}
      className={className}
      line={detail}
      state={summary && <StatusBadge>{summary}</StatusBadge>}
      aside={
        limit && limit < items.length ? (
          <ExpandRows expanded={all} toggle={() => update({ expanded: !all })} label={all ? say.less : say.all} />
        ) : null
      }
    >
      <div className={page ? undefined : "-mx-4"}>
        <OutcomeRows {...props} items={limit && !all ? newest(items).slice(0, limit) : items} />
      </div>
    </Frame>
  );
}
