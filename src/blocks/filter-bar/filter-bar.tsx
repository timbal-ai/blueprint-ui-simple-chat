import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { ChevronDown } from "@/ui/icons";
import { SearchInput } from "@/ui/search-input";

export interface FilterBarOption {
  value: string;
  label: string;
  /** How many rows have this value, shown at the end of the option. */
  count?: number;
}

export interface FilterBarFilter {
  id: string;
  /** What is being narrowed: "Status", "Owner". */
  label: string;
  options: FilterBarOption[];
  /** Several values at once instead of one. */
  multiple?: boolean;
  /** The chosen values. Empty means "any". */
  value: string[];
  onChange: (value: string[]) => void;
}

export interface FilterBarProps {
  /** The search field. Leave it out when the list has nothing to search by. */
  search?: { value: string; onChange: (value: string) => void; placeholder?: string };
  filters?: FilterBarFilter[];
  /** Shows "Clear" while anything is narrowed, and is called when it is pressed. */
  onClear?: () => void;
  /** One quiet line after the filters: "128 results". */
  summary?: ReactNode;
  /** Buttons at the end of the bar: Export, New. */
  actions?: ReactNode;
  className?: string;
}

/**
 * Narrow a list: a search field, a few filters, and one way back to
 * everything. Fully controlled, so the page owns the state and can keep it in
 * the URL. It usually sits in `DataTable`'s `toolbar`. `/` focuses the search.
 *
 * @avoid Switching between views of the same data (a range, a mode): that is
 *   `SegmentedControl`. More than four or five filters: the list needs fewer.
 * @example
 * <FilterBar
 *   search={{ value: query, onChange: setQuery, placeholder: "Search invoices" }}
 *   filters={[{ id: "status", label: "Status", options: STATUSES, multiple: true, value: status, onChange: setStatus }]}
 *   onClear={() => { setQuery(""); setStatus([]); }}
 *   summary={`${rows.length} invoices`}
 * />
 */
export function FilterBar({ search, filters = [], onClear, summary, actions, className }: FilterBarProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const narrowed = Boolean(search?.value) || filters.some((filter) => filter.value.length > 0);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.closest("input, textarea, select, [contenteditable='true']");
      if (event.key !== "/" || typing || event.metaKey || event.ctrlKey || event.altKey) return;
      const input = barRef.current?.querySelector<HTMLInputElement>("input[type='search']");
      if (!input) return;
      event.preventDefault();
      input.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div ref={barRef} data-slot="filter-bar" className={cn("flex flex-wrap items-center gap-2", className)}>
      {search ? (
        <SearchInput
          value={search.value}
          onValueChange={search.onChange}
          placeholder={search.placeholder ?? "Search"}
          aria-label={search.placeholder ?? "Search"}
          onKeyDown={(event) => {
            if (event.key === "Escape" && search.value) search.onChange("");
          }}
          className="w-full sm:w-56"
        />
      ) : null}
      {filters.map((filter) => (
        <FilterMenu key={filter.id} filter={filter} />
      ))}
      {narrowed && onClear ? (
        <Button variant="ghost" size="sm" onClick={onClear}>
          Clear
        </Button>
      ) : null}
      {summary ? <p className="text-sm text-ink-tertiary tabular-nums">{summary}</p> : null}
      {actions ? <div className="ml-auto flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}

function FilterMenu({ filter }: { filter: FilterBarFilter }) {
  const chosen = filter.options.filter((option) => filter.value.includes(option.value));
  const toggle = (value: string) =>
    filter.onChange(filter.value.includes(value) ? filter.value.filter((item) => item !== value) : [...filter.value, value]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" className="max-w-56">
          <span className={chosen.length > 0 ? "text-ink-tertiary" : undefined}>{filter.label}</span>
          {chosen.length === 1 ? <span className="truncate">{chosen[0].label}</span> : null}
          {chosen.length > 1 ? <span className="tabular-nums">{chosen.length}</span> : null}
          <ChevronDown className="text-icon-muted" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-48">
        {filter.multiple ? (
          filter.options.map((option) => (
            <DropdownMenuCheckboxItem key={option.value} checked={filter.value.includes(option.value)} onCheckedChange={() => toggle(option.value)}>
              <OptionLabel option={option} />
            </DropdownMenuCheckboxItem>
          ))
        ) : (
          // Choosing the current value again clears the filter.
          <DropdownMenuRadioGroup value={filter.value[0] ?? ""}>
            {filter.options.map((option) => (
              <DropdownMenuRadioItem
                key={option.value}
                value={option.value}
                onSelect={() => filter.onChange(filter.value[0] === option.value ? [] : [option.value])}
              >
                <OptionLabel option={option} />
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function OptionLabel({ option }: { option: FilterBarOption }) {
  return (
    <>
      <span className="min-w-0 flex-1 truncate">{option.label}</span>
      {option.count === undefined ? null : <span className="text-ink-tertiary tabular-nums">{option.count}</span>}
    </>
  );
}
