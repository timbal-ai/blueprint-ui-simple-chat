import { cn } from "@/lib/utils";
import { Select, type SelectGroup, type SelectOption } from "@/house/controls/select";

/**
 * A filter in a toolbar that is not a table's: the house `Select` as the pill
 * (`.pill`), the same face as the period and a report's menus (`PeriodPicker`,
 * `PillMenu`), so every dropdown over a view is one height. As wide as the
 * choice it shows, so its words are never cut (a calendar's team, a board's
 * kind). The first option is the one that narrows nothing ("All teams").
 *
 * A table's filters are never these: its fields are data and `TablePanel`
 * draws them in its one search-and-filter bar.
 */
export function FilterSelect({
  label,
  value,
  onValueChange,
  options,
  all,
  className,
}: {
  /** What it filters by, for a screen reader: "Status", "Team". */
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: (SelectOption | SelectGroup)[];
  /** The choice that narrows nothing, put first. With it, a filter with fewer than two other choices is not shown. */
  all?: { value: string; label: string };
  className?: string;
}) {
  if (all && options.length < 2) {
    if (import.meta.env.DEV) console.warn(`FilterSelect "${label}" has ${options.length} choice${options.length === 1 ? "" : "s"}, so it is not shown: take it out, or check the data it reads.`);
    return null;
  }
  return (
    <Select
      face="pill"
      aria-label={label}
      className={cn("w-fit! max-w-64 flex-none", className)}
      value={value}
      onValueChange={onValueChange}
      options={all ? [all, ...options] : options}
    />
  );
}
