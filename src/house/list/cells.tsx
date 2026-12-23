import type { ReactNode } from "react";

import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { LimitAlert } from "@/house/icons";
import { Tooltip } from "@/stacks/ui/tooltip";

/**
 * The kinds of cell a list of records needs, so a column's `cell` writes no
 * markup of its own. Each sits in the row's 13 px type; a glyph is the table's
 * 16 px box. Beside these: a state is `StatusBadge`, a figure a `numeric`
 * column, plain words the row's value as it is.
 *
 *   { id: "name", header: "Job", cell: (job) => <TitleCell title={job.name} description={job.summary} /> }
 *   { id: "site", header: "Site", cell: (job) => <IconCell icon={<Building />}>{job.site}</IconCell> }
 *   { id: "needs", header: "Needs", cell: (job) => <IconSet items={needs(job)} /> }
 */

/**
 * A record's name over what it is, in a narrow column: the description wraps
 * to two or three lines and the row grows with it, while the other cells stay
 * centred beside it. The name is the row's one semibold word.
 */
export function TitleCell({ title, description, className }: { title: ReactNode; description?: ReactNode; className?: string }) {
  return (
    <span data-cell-wrap className={cn("flex flex-col", className)}>
      <span className="font-semibold text-ink-strong">{title}</span>
      {description ? <span className="text-ink">{description}</span> : null}
    </span>
  );
}

/**
 * A record's reference with a warning at the end of its column: something about
 * it to know before acting (a fraud risk, a failed address). The glyph says its
 * words on hover, on Tab and to a screen reader; no flag, only the reference.
 */
export function FlagCell({ flag, children, className }: { flag?: string; children: ReactNode; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", flag && "table-cell-flagged", className)}>
      <span className="min-w-0 truncate">{children}</span>
      {flag ? (
        <Tooltip content={flag} placement="top" className="ml-auto">
          <span role="img" aria-label={flag} tabIndex={0} className="table-cell-flag">
            <LimitAlert aria-hidden />
          </span>
        </Tooltip>
      ) : null}
    </span>
  );
}

/**
 * A glyph and its words ("All customers" after a person), or a glyph alone,
 * which then says its `label` on hover and to a screen reader.
 */
export function IconCell({ icon, label, children, className }: { icon: ReactNode; label?: string; children?: ReactNode; className?: string }) {
  if (children === undefined || children === null) {
    return (
      <Tooltip content={label} placement="top" disabled={!label}>
        <span role="img" aria-label={label} className={cn("table-cell-glyph", className)}>
          {icon}
        </span>
      </Tooltip>
    );
  }
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2", className)}>
      <span aria-hidden className="table-cell-glyph">
        {icon}
      </span>
      <span className="min-w-0 truncate">{children}</span>
    </span>
  );
}

/**
 * A person in a row: their initials, their name and a detail (a role, a
 * team); `narrow` is a line shown only when the table is narrow, to carry
 * what the columns that stepped out would have said (a site, a phone).
 */
export function PersonCell({ name, detail, narrow, className }: { name: string; detail?: ReactNode; narrow?: ReactNode; className?: string }) {
  return (
    <span data-cell-wrap className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <Avatar name={name} size="xs" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-ink">{name}</span>
        {detail ? <span className="truncate text-ink-secondary">{detail}</span> : null}
        {narrow ? <span className="hidden truncate text-ink-secondary @max-xl:block">{narrow}</span> : null}
      </span>
    </span>
  );
}

export interface IconSetItem {
  id: string;
  icon: ReactNode;
  /** What the glyph stands for: "Order discounts". */
  label: string;
  on: boolean;
}

/** A few small glyphs that each say yes or no (what a record combines with, the channels it uses): dim when off. */
export function IconSet({ items, className }: { items: IconSetItem[]; className?: string }) {
  const said = items.filter((item) => item.on).map((item) => item.label);
  return (
    <span role="img" aria-label={said.length ? said.join(", ") : words.table.none} className={cn("inline-flex items-center gap-1.5", className)}>
      {items.map((item) => (
        <Tooltip key={item.id} content={item.label} placement="top">
          <span aria-hidden data-on={item.on || undefined} className="table-cell-glyph table-cell-glyph-set">
            {item.icon}
          </span>
        </Tooltip>
      ))}
    </span>
  );
}
