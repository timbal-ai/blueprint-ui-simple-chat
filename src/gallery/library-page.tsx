import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { piecePath } from "@/gallery/library";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { STACKS } from "@/stacks/catalog";
import { EmptyState } from "@/stacks/ui/empty-state";
import { FilterChips } from "@/stacks/ui/filter-chips";
import { SearchInput } from "@/stacks/ui/search-input";

/**
 * The base components, by category. The search and the categories live in the address, so a result
 * can be linked.
 */
export default function LibraryPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const picked = useMemo(() => params.getAll("category"), [params]);

  const onShelf = STACKS;
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of onShelf) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    return [...counts].map(([value, count]) => ({ value, label: value, count }));
  }, [onShelf]);

  const groups = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const shown = onShelf.filter((item) => {
      if (picked.length > 0 && !picked.includes(item.category)) return false;
      const text = `${item.name} ${item.slug} ${item.category} ${item.description}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
    const byCategory = new Map<string, typeof shown>();
    for (const item of shown) byCategory.set(item.category, [...(byCategory.get(item.category) ?? []), item]);
    return { count: shown.length, list: [...byCategory].map(([category, items]) => ({ category, items })) };
  }, [onShelf, picked, query]);

  const change = (edit: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(params);
    edit(next);
    setParams(next, { replace: true });
  };

  return (
    <PageBody width="full">
      <ScreenHeader description={groups.count === onShelf.length ? `${onShelf.length} base components` : `${groups.count} of ${onShelf.length}`} />
      <div className="flex flex-col gap-3">
        <SearchInput
          aria-label="Search the base components"
          placeholder="Search by name or by what it does"
          value={query}
          onValueChange={(value) => change((next) => (value ? next.set("q", value) : next.delete("q")))}
          shortcut={false}
          className="max-w-md"
        />
        {categories.length > 1 ? (
          <FilterChips
            aria-label="Category"
            size="sm"
            options={categories}
            value={picked}
            onValueChange={(value) => change((next) => (next.delete("category"), value.forEach((entry) => next.append("category", entry))))}
          />
        ) : null}
      </div>
      {groups.count === 0 ? (
        <EmptyState
          variant="no-results"
          title="Nothing matches"
          description="Try fewer words, or another category."
          primaryAction={{ label: "Clear the search", onClick: () => change((next) => (next.delete("q"), next.delete("category"))) }}
        />
      ) : (
        groups.list.map((group) => (
          <section key={group.category} aria-labelledby={`shelf-${group.category}`} className="flex flex-col gap-2">
            <h2 id={`shelf-${group.category}`} className="text-xs font-medium text-ink-tertiary">
              {group.category}
              <span className="ml-1.5 font-normal tabular-nums">{group.items.length}</span>
            </h2>
            <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((item) => (
                <li key={item.slug} className="min-w-0 border-b border-hairline">
                  <Link to={piecePath(item)} className="group flex min-w-0 flex-col rounded-md py-2 outline-none focus-visible:shadow-(--shadow-focus)">
                    <span className="truncate text-sm text-ink transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) group-hover:text-ink-secondary">{item.name}</span>
                    <span className="truncate text-xs text-ink-tertiary">{item.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </PageBody>
  );
}
