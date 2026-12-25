import { Fragment, useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronRight } from "@/house/icons";
import { Panel } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { EASE_SMOOTH_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";

export interface ExpandableColumn<T> {
  label: string;
  cell: (row: T) => ReactNode;
  /** Keep one or two identifying columns visible; move the rest into details. */
  fold?: boolean;
  numeric?: boolean;
}
export interface ExpandableTableProps<T> {
  label: string;
  rows: readonly T[];
  columns: readonly ExpandableColumn<T>[];
  rowId: (row: T) => string;
  rowLabel: (row: T) => string;
  details: (row: T) => ReactNode;
  multiple?: boolean;
}

export function ExpandableTable<T>({ label, columns, rows, rowId, rowLabel, details, multiple }: ExpandableTableProps<T>) {
  const [open, setOpen] = useState<string[]>([]);
  const prefix = useId();
  const reduce = useReducedMotion();
  const say = words.parts.datagrid.expandableTable;
  const all = rows.every((row) => open.includes(rowId(row)));
  const folded = columns.filter((c) => c.fold);
  const style = (c: ExpandableColumn<T>) =>
    cn("p-2 last:pr-4 wrap-anywhere", c.numeric && "text-right tabular-nums", c.fold && "hidden @xl:table-cell");
  return (
    <Panel
      title={label}
      bodyClassName="@container overflow-hidden rounded-b-(--r-card)"
      aside={
        multiple &&
        rows.length > 1 && (
          <Button size="sm" variant="secondary" onClick={() => setOpen(all ? [] : rows.map(rowId))}>
            {all ? say.collapse : say.expand}
          </Button>
        )
      }
    >
      {!rows.length ? (
        <p className="px-4 pb-4 text-body text-ink-secondary">{say.empty}</p>
      ) : (
        <table aria-label={label} className="w-full table-auto text-left text-body @xl:table-fixed">
          <thead className="text-xs text-ink-secondary">
            <tr>
              <th className="w-11" />
              {columns.map((c) => (
                <th key={c.label} scope="col" className={cn(style(c), "font-normal")}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const id = rowId(row);
              const shown = open.includes(id);
              const target = `${prefix}-${i}`;
              function toggle() {
                setOpen(shown ? open.filter((key) => key !== id) : multiple ? [...open, id] : [id]);
              }
              return (
                <Fragment key={id}>
                  <tr
                    className="cursor-pointer border-t border-hairline hover:bg-fill"
                    onClick={(e) => {
                      if (!(e.target as Element).closest("a,button,input,select,textarea")) toggle();
                    }}
                  >
                    <td className="p-0">
                      <button
                        type="button"
                        aria-label={rowLabel(row)}
                        aria-expanded={shown}
                        aria-controls={shown ? target : undefined}
                        className="grid size-11 place-items-center rounded-full text-ink-secondary focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-brand"
                        onClick={toggle}
                        onKeyDown={(e) => {
                          if ((e.key === "ArrowRight" && !shown) || (shown && ["ArrowLeft", "Escape"].includes(e.key))) {
                            e.preventDefault();
                            toggle();
                          }
                        }}
                      >
                        <motion.span
                          animate={{ rotate: shown ? 90 : 0 }}
                          transition={{ duration: reduce ? 0 : 0.2, ease: EASE_SMOOTH_OUT }}
                        >
                          <ChevronRight className="size-4" />
                        </motion.span>
                      </button>
                    </td>
                    {columns.map((c) => (
                      <td key={c.label} className={style(c)}>
                        {c.cell(row)}
                      </td>
                    ))}
                  </tr>
                  <tr aria-hidden={!shown}>
                    <td colSpan={columns.length + 1} className="p-0">
                      <AnimatePresence>
                        {shown && (
                          <motion.div
                            id={target}
                            initial={{ height: 0 }}
                            animate={{ height: "auto" }}
                            exit={{ height: 0 }}
                            transition={{ duration: reduce ? 0 : 0.2, ease: EASE_SMOOTH_OUT }}
                            className="overflow-hidden"
                            onKeyDown={(e) => {
                              if (e.key === "Escape" && !e.defaultPrevented) {
                                e.currentTarget.closest("tr")?.previousElementSibling?.querySelector("button")?.focus();
                                toggle();
                              }
                            }}
                          >
                            <div className="mx-3 mb-3 rounded-xl bg-surface-sunken p-3 wrap-anywhere">
                              {!!folded.length && (
                                <dl className="mb-2 grid grid-cols-2 gap-2 border-b border-hairline pb-2 @xl:hidden">
                                  {folded.map((c) => (
                                    <div key={c.label}>
                                      <dt className="text-xs text-ink-secondary">{c.label}</dt>
                                      <dd>{c.cell(row)}</dd>
                                    </div>
                                  ))}
                                </dl>
                              )}
                              {details(row)}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      )}
    </Panel>
  );
}
