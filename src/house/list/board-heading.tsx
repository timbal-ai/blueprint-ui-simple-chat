import type { ReactNode } from "react";

import { num } from "@/house/format";
import { cn } from "@/lib/utils";
import type { BoardColumn } from "./board-model";
import "@/styles/boards.css";

interface BoardHeadingProps {
  column: BoardColumn;
  name: string;
  size: number;
  icon?: ReactNode;
  actions?: ReactNode;
  unit?: readonly [string, string];
}

export function BoardHeading({ column, name, size, icon, actions, unit }: BoardHeadingProps) {
  const count = column.count ?? size;
  const expanded = column.count != null || column.value != null;
  return (
    <div className="board-heading flex min-w-0 items-center gap-2">
      {icon}
      <h3 className={cn("flex min-w-0 items-center gap-2 text-body font-medium", expanded && "flex-wrap wrap-anywhere")}>
        <span className={expanded ? undefined : "truncate"}>{name}</span>
        <span className="board-count text-xs tabular-nums">
          {num(count)}
          {unit && <span className="sr-only"> {unit[count === 1 ? 0 : 1]}</span>}
        </span>
        {column.value != null && <span className="text-xs text-ink-secondary">{column.value}</span>}
      </h3>
      {actions}
    </div>
  );
}
