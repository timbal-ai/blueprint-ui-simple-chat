import { cn } from "@/lib/utils";
import { Select, type SelectGroup, type SelectOption } from "@/house/controls/select";

/**
 * A filter in a toolbar that is not a table's: the house `Select` with the
 * search's own face (one height, one capsule, one edge: they share a row), as
 * wide as the choice it shows, so its words are never cut (a calendar's team,
 * a board's kind). The first option is the one that narrows nothing
 * ("All teams").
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
  if (all && options.length < 2) return null;
  return (
    <Select
      size="sm"
      aria-label={label}
      className={cn("filter-face w-fit! max-w-64 flex-none", className)}
      value={value}
      onValueChange={onValueChange}
      options={all ? [all, ...options] : options}
    />
  );
}
