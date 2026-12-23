import { useState, type ReactNode } from "react";

import { Search } from "@/house/icons";
import { matchesWords } from "@/house/list/table-filter";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Input } from "@/stacks/ui/input";

export interface CardListItem {
  id: string;
  label: string;
  /** A quiet line under the label. */
  detail?: ReactNode;
  /** At the right: a count, a value. */
  end?: ReactNode;
}

/**
 * A short list and the chosen item's detail inside one card, as the reference's
 * product editor holds its variants: the items in a column at the left, the
 * one picked read or edited at the right, nothing sent to another page. `head`
 * is a grey band over both for what the items are made of (option chips, an
 * add). Where the card is narrow, the list sits over the detail. Over eight
 * items the list gets a search. The list is one stop for Tab; up and down move
 * through it.
 */
export function CardListDetail({
  items,
  selected,
  onSelect,
  label,
  head,
  listAction,
  children,
}: {
  items: CardListItem[];
  selected: string | null;
  onSelect: (id: string) => void;
  /** What the items are, for a screen reader: "Units". */
  label: string;
  head?: ReactNode;
  /** One glyph at the top of the list: add an item. */
  listAction?: ReactNode;
  /** The picked item's detail. */
  children: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const searchable = items.length > 8;
  const needle = searchable ? query.trim() : "";
  const shown = needle ? items.filter((item) => matchesWords(item.label, needle)) : items;
  const tabStop = shown.find((item) => item.id === selected) ?? shown[0];
  return (
    <div className="@container flex min-w-0 flex-col rounded-(--r-card) bg-card shadow-(--shadow-surface)">
      {head ? <div className="flex flex-wrap items-center gap-2 rounded-t-(--r-card) border-b border-hairline bg-surface-sunken px-3 py-2.5">{head}</div> : null}
      <div className="flex min-w-0 flex-col @xl:flex-row">
        <div className="flex min-w-0 flex-col gap-2 border-hairline p-2 @max-xl:border-b @xl:w-56 @xl:shrink-0 @xl:border-r">
          {searchable || listAction ? (
            <div className="flex items-center gap-1">
              {searchable ? (
                <Input type="search" size="sm" value={query} onValueChange={setQuery} placeholder={words.recordPage.search} aria-label={words.recordPage.search} leadingIcon={<Search />} className="min-w-0 flex-1" />
              ) : (
                <span className="flex-1" />
              )}
              {listAction}
            </div>
          ) : null}
          <ul
            aria-label={label}
            className="flex flex-col gap-0.5"
            onKeyDown={(event) => {
              // Up and down move through the items and open each, as a list beside its detail does.
              if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
              const at = shown.findIndex((item) => item.id === (event.target as HTMLElement).dataset.item);
              const next = shown[Math.min(shown.length - 1, Math.max(0, at + (event.key === "ArrowDown" ? 1 : -1)))];
              event.preventDefault();
              if (!next || next === shown[at]) return;
              onSelect(next.id);
              event.currentTarget.querySelector<HTMLButtonElement>(`[data-item="${CSS.escape(next.id)}"]`)?.focus();
            }}
          >
            {shown.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  data-item={item.id}
                  tabIndex={item === tabStop ? 0 : -1}
                  aria-current={item.id === selected ? "true" : undefined}
                  onClick={() => onSelect(item.id)}
                  className={cn(
                    "flex min-h-9 w-full items-center gap-3 rounded-lg px-2.5 py-1.5 text-left outline-none transition-colors duration-(--duration-quick) focus-visible:shadow-(--shadow-focus)",
                    item.id === selected ? "bg-fill-selected" : "hover:bg-fill-hover",
                  )}
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-body font-medium text-ink">{item.label}</span>
                    {item.detail ? <span className="truncate text-xs text-ink-secondary">{item.detail}</span> : null}
                  </span>
                  {item.end ? <span className="shrink-0 text-body text-ink-secondary tabular-nums">{item.end}</span> : null}
                </button>
              </li>
            ))}
            {shown.length === 0 ? <li className="px-2.5 py-1.5 text-body text-ink-secondary">{words.recordPage.noMatch}</li> : null}
          </ul>
        </div>
        <div className="min-w-0 flex-1 p-4">{children}</div>
      </div>
    </div>
  );
}
