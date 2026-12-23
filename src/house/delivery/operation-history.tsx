import { StatusBadge } from "@/house/state/status-badge";
import { Rocket } from "@/house/icons";
import { useState } from "react";
import { ExpandRows } from "./frame";
import { words } from "@/house/locale";
import { newest } from "./model";
import { Frame } from "./frame";
import { OutcomeRows, type OutcomeRowsProps } from "./outcome-log";

export type { Outcome } from "./outcome-log";
export interface OperationHistoryProps extends OutcomeRowsProps {
  label: string;
  summary?: string;
  detail?: string;
  limit?: number;
  className?: string;
}

export function OperationHistory({ label, className, summary, detail, limit, items, ...props }: OperationHistoryProps) {
  const [all, setAll] = useState(false);
  const say = words.work.delivery.report;
  return (
    <Frame
      mark={<Rocket />}
      title={label}
      className={className}
      line={detail}
      state={summary && <StatusBadge>{summary}</StatusBadge>}
      aside={
        limit && limit < items.length ? (
          <ExpandRows expanded={all} toggle={() => setAll(!all)} label={all ? say.less : say.all} />
        ) : null
      }
    >
      <div className="-mx-4">
        <OutcomeRows {...props} items={limit && !all ? newest(items).slice(0, limit) : items} />
      </div>
    </Frame>
  );
}
