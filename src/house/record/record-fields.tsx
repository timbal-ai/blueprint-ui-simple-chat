import { useId, type ReactNode } from "react";

import { Check, ChevronsUpDown, Plus } from "@/house/icons";
import { Truncated } from "@/house/layout/truncated";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { DropdownMenu } from "@/house/controls/dropdown-menu";

/**
 * An optional field that is not filled yet: a dashed "+ Label" that becomes
 * the field when pressed. A record shows the fields it has; the ones it could
 * have wait here, never as empty inputs.
 */
export function FieldAdder({ label, name, onAdd }: { label: string; /** What is added, when the label alone does not say it ("Add" in a row of "Engine"). */ name?: string; onAdd: () => void }) {
  return (
    <button
      type="button"
      onClick={onAdd}
      aria-label={words.recordPage.add(name ?? label)}
      className="inline-flex h-7 max-w-full items-center gap-1.5 rounded-full border border-dashed border-dash px-2.5 text-body text-ink-secondary outline-none transition-colors duration-(--duration-quick) hover:bg-fill-hover hover:text-ink focus-visible:shadow-(--shadow-focus) [&_svg]:size-3.5 [&_svg]:shrink-0"
    >
      <Plus aria-hidden />
      <span className="truncate">{label}</span>
    </button>
  );
}

/** The optional fields of a section, in one wrapping row. Nothing is drawn when every one is filled. */
export function FieldAdders({ items, onAdd, className }: { items: { id: string; label: string; name?: string }[]; onAdd: (id: string) => void; className?: string }) {
  if (items.length === 0) return null;
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {items.map((item) => (
        <FieldAdder key={item.id} label={item.label} name={item.name} onAdd={() => onAdd(item.id)} />
      ))}
    </div>
  );
}

/**
 * A label and its value joined in one grey chip: "SKU  EX-12-0042", "Size  S | M | L",
 * "Charge VAT  ⬤". The value sits in a white capsule; `values` are an option's
 * values parted by hairlines; `control` puts a small control there instead (a `Switch size="sm"`).
 */
export function ValueChip({ label, value, values, control, className }: { label: string; value?: string; values?: string[]; control?: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex h-7 max-w-full min-w-0 items-center gap-2 rounded-full bg-fill pl-3 text-body", control ? "pr-1.5" : "pr-1", className)}>
      <span className="min-w-0 truncate text-ink-secondary">{label}</span>
      {value !== undefined ? (
        <span className="flex h-5 min-w-0 items-center rounded-full bg-card px-2 text-ink shadow-(--shadow-raised)">
          <Truncated text={value} className="text-xs" />
        </span>
      ) : null}
      {values?.length ? (
        <span className="flex h-5 min-w-0 items-center divide-x divide-hairline rounded-full bg-card shadow-(--shadow-raised)">
          {values.map((item) => (
            <span key={item} className="min-w-0 truncate px-2 text-xs whitespace-nowrap text-ink tabular-nums">
              {item}
            </span>
          ))}
        </span>
      ) : null}
      {control}
    </span>
  );
}

/**
 * One group of a record's side column: a small title with its add or edit
 * glyph at the right, then its facts. Groups are parted by hairlines and sit
 * on the page, with no card (`RecordPage` `aside`).
 */
export function FactsGroup({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex min-w-0 flex-col gap-1.5">
      {title || action ? (
        <div className="flex min-h-7 items-center justify-between gap-2">
          {title ? <h2 className="min-w-0 wrap-anywhere text-body font-semibold text-ink">{title}</h2> : <span />}
          {action ? <div className="-my-1 flex shrink-0 items-center">{action}</div> : null}
        </div>
      ) : null}
      <div className="flex min-w-0 flex-col gap-1">{children}</div>
    </section>
  );
}

/**
 * What is known of a record, to read: each label beside its value, never at
 * the other end of the page. In a wide section the facts take two columns; in
 * a pane, one. `sum` is for amounts that add up: the figures line up at the
 * right of a narrow block and the last one is the total.
 *
 * Show what someone checks before they act; the rest waits in the history.
 */
export function Facts({ items, sum = false, className }: { items: { label: string; value: ReactNode }[]; sum?: boolean; className?: string }) {
  return (
    <div className={cn("@container min-w-0", className)}>
      <dl className={cn("grid min-w-0 text-body", sum ? "max-w-sm gap-y-1.5" : "gap-x-12 gap-y-2 @2xl:grid-cols-2")}>
        {items.map(({ label, value }) => (
          <div
            key={label}
            className={cn(
              "min-w-0",
              sum ? "flex items-baseline justify-between gap-4 not-only:last:border-t not-only:last:border-hairline not-only:last:pt-1.5 not-only:last:font-semibold" : "grid grid-cols-3 items-baseline gap-3",
            )}
          >
            <dt className="min-w-0 wrap-anywhere text-ink-secondary">{label}</dt>
            <dd className={cn("min-w-0 text-ink tabular-nums", sum ? "text-right whitespace-nowrap" : "col-span-2 wrap-anywhere")}>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * A fact in a side group. With a `label`, the label at the left in ink and the
 * value at the right in grey, on one 28 px line (a `FactSelect` there changes
 * it in place); without one, a line of its own, and `quiet` greys what says
 * there is nothing ("No address").
 */
export function FactRow({ label, quiet = false, children }: { label?: string; quiet?: boolean; children: ReactNode }) {
  if (!label) {
    return <div className={cn("min-w-0 text-body wrap-anywhere", quiet ? "text-ink-secondary" : "text-ink")}>{children}</div>;
  }
  return (
    <div className="flex min-h-7 min-w-0 items-center justify-between gap-3 text-body">
      <span className="max-w-1/2 wrap-anywhere text-ink">{label}</span>
      <span className="flex min-w-0 flex-1 justify-end text-right wrap-anywhere text-ink-secondary">{children}</span>
    </div>
  );
}

/**
 * A value chosen in place in a fact row: the value and a small up-and-down
 * glyph, no box, opening a menu of the options with the current one ticked.
 */
export function FactSelect({ label, value, options, onChange, placeholder }: { label: string; value: string | null; options: { value: string; label: string }[]; onChange: (value: string) => void; placeholder?: string }) {
  const current = options.find((option) => option.value === value);
  return (
    <DropdownMenu
      align="end"
      width={220}
      className="max-w-full min-w-0"
      triggerLabel={words.recordPage.choose(label)}
      triggerClassName="-mr-2 flex h-7 min-w-0 items-center gap-1 rounded-lg px-2 text-body text-ink-secondary outline-none transition-colors duration-(--duration-quick) hover:bg-fill-hover hover:text-ink focus-visible:shadow-(--shadow-focus)"
      trigger={
        <>
          <span className="truncate">{current?.label ?? placeholder ?? "—"}</span>
          <ChevronsUpDown aria-hidden className="size-3.5 shrink-0 text-icon-muted" />
        </>
      }
      groups={[
        {
          items: options.map((option) => ({
            id: option.value,
            label: option.label,
            icon: option.value === value ? <Check /> : <span className="size-4" />,
            onSelect: () => onChange(option.value),
          })),
        },
      ]}
    />
  );
}

/**
 * The record's name where the page edits it: it reads as the page's title and
 * is a field, with its label small over it. A fill under the pointer and the
 * focus ring say it can be typed in. Its size is marked important: the house's
 * field contract (`styles/theme.css`) sets every field to the body size.
 */
export function TitleField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string }) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-body text-ink-secondary">
        {label}
      </label>
      <input
        id={id}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="-mx-2 h-11 min-w-0 rounded-xl bg-transparent px-2 text-4xl! font-medium! text-ink-strong outline-none transition-colors duration-(--duration-quick) placeholder:text-ink-tertiary hover:bg-fill-hover focus-visible:bg-card focus-visible:shadow-(--shadow-field-focus)"
      />
    </div>
  );
}
