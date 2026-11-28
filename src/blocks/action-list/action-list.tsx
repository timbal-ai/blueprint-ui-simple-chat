import { useState, type ReactNode } from "react";

import { BlockStates } from "@/blocks/block-states";
import type { BlockStateProps } from "@/blocks/state";
import { Button } from "@/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/ui/dropdown-menu";
import { MoreHorizontal } from "@/ui/icons";
import { Skeleton } from "@/ui/skeleton";

export interface ActionListItem {
  id: string;
  /** The thing that needs attention: a request, an invoice, a person. */
  title: string;
  /** One quiet line under it: who, since when, why. */
  meta?: ReactNode;
  /** Before the title: an `Avatar`, a status dot. */
  leading?: ReactNode;
  /** Before the verb: an amount, a due date, a `Badge`. */
  trailing?: ReactNode;
  /** The row's one verb. */
  action: { label: string; onAction: () => void; variant?: "default" | "primary" | "danger" };
  /** Makes the title open the record. */
  onOpen?: () => void;
  /** `DropdownMenuItem`s for what else can be done with the row. */
  menu?: ReactNode;
}

export interface ActionListGroup {
  id: string;
  /** What the rows have in common: "Expenses to approve". */
  title: string;
  items: ActionListItem[];
}

export interface ActionListProps extends BlockStateProps {
  /** A group with no items is not drawn. */
  groups: ActionListGroup[];
  /** Rows a group shows before "Show N more". */
  initialCount?: number;
}

/**
 * Clear what needs attention: groups of rows, each a thing and its one verb.
 * The count sits in the group's header; an empty group disappears. The page
 * removes a row once its action is done.
 *
 * @avoid Browsing or comparing records: that is `DataTable`. History that
 *   needs no action: that is `ActivityFeed`.
 * @example
 * <ActionList
 *   groups={[{
 *     id: "expenses",
 *     title: "Expenses to approve",
 *     items: expenses.map((expense) => ({
 *       id: expense.id,
 *       title: expense.title,
 *       meta: `${expense.owner} · ${formatRelative(expense.submittedAt)}`,
 *       trailing: formatUsd(expense.amount),
 *       action: { label: "Approve", onAction: () => approve(expense.id) },
 *     })),
 *   }]}
 *   empty={{ title: "Nothing needs you right now" }}
 * />
 */
export function ActionList({ groups, initialCount = 5, loading, error, empty }: ActionListProps) {
  const shown = groups.filter((group) => group.items.length > 0);
  return (
    <BlockStates
      loading={loading}
      error={error}
      empty={empty}
      isEmpty={shown.length === 0}
      skeleton={
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-40" />
          <div className="overflow-hidden rounded-xl border border-table-border bg-card">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="flex h-14 items-center gap-3 border-b border-hairline px-4 last:border-0">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="ml-auto h-7 w-20" />
              </div>
            ))}
          </div>
        </div>
      }
    >
      <div data-slot="action-list" className="flex flex-col gap-6">
        {shown.map((group) => (
          <Group key={group.id} group={group} initialCount={initialCount} />
        ))}
      </div>
    </BlockStates>
  );
}

function Group({ group, initialCount }: { group: ActionListGroup; initialCount: number }) {
  const [expanded, setExpanded] = useState(false);
  const hidden = group.items.length - initialCount;
  const items = expanded ? group.items : group.items.slice(0, initialCount);
  const headingId = `action-list-${group.id}`;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2">
      <h3 id={headingId} className="flex items-baseline gap-2 text-sm font-medium text-ink">
        {group.title}
        <span className="font-normal text-ink-tertiary tabular-nums">{group.items.length}</span>
      </h3>
      <ul className="overflow-hidden rounded-xl border border-table-border bg-card">
        {items.map((item) => (
          <li key={item.id} className="flex min-h-14 items-center gap-x-3 gap-y-2 border-b border-hairline px-4 py-2 last:border-0 max-sm:flex-wrap">
            {/* On a phone the row is two lines: what it is and its menu, then its amount and its verb. */}
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {item.leading ? <span className="flex shrink-0">{item.leading}</span> : null}
              <div className="min-w-0 flex-1">
                {item.onOpen ? (
                  <button
                    type="button"
                    onClick={item.onOpen}
                    className="-mx-1 block max-w-full truncate rounded-md px-1 text-left text-sm font-medium text-ink outline-none hover:underline focus-visible:shadow-(--shadow-focus)"
                  >
                    {item.title}
                  </button>
                ) : (
                  <p className="truncate text-sm font-medium text-ink">{item.title}</p>
                )}
                {item.meta ? <p className="truncate text-sm text-ink-tertiary">{item.meta}</p> : null}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 max-sm:order-2 max-sm:w-full max-sm:min-w-0">
              {item.trailing ? (
                <span className="flex items-center gap-2 text-sm text-ink-secondary tabular-nums max-sm:min-w-0 max-sm:overflow-hidden">{item.trailing}</span>
              ) : null}
              <Button size="sm" variant={item.action.variant ?? "default"} className="max-sm:ml-auto" onClick={item.action.onAction}>
                {item.action.label}
              </Button>
            </div>
            {item.menu ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" iconOnly aria-label={`More actions for ${item.title}`} className="-mr-2 max-sm:order-1 sm:-ml-1">
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">{item.menu}</DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </li>
        ))}
      </ul>
      {hidden > 0 ? (
        <Button variant="ghost" size="sm" className="self-start" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Show fewer" : `Show ${hidden} more`}
        </Button>
      ) : null}
    </section>
  );
}
