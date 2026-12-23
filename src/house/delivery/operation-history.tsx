import { Frame } from "./frame";
import { OutcomeRows, type OutcomeRowsProps } from "./outcome-log";

export type { Outcome } from "./outcome-log";
export interface OperationHistoryProps extends OutcomeRowsProps {
  label: string;
  className?: string;
}

export function OperationHistory({ label, className, ...props }: OperationHistoryProps) {
  return <Frame title={label} className={className}><OutcomeRows {...props} /></Frame>;
}
