import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { houseByJob, housePath, houseUsage } from "@/gallery/house";
import { InlineCode } from "@/gallery/inline-code";
import { HOUSE } from "@/house/catalog";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Badge } from "@/stacks/ui/badge";
import { EmptyState } from "@/stacks/ui/empty-state";
import { SearchInput } from "@/stacks/ui/search-input";

/**
 * The house's own pieces by the job they do: what a screen takes from
 * `@/house` (and the two chat pieces a screen mounts). A piece with a sample opens running; a hook or a module shows
 * its import, and `bun run stacks:show <slug>` its signature.
 */
export default function HouseShelfPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";

  const groups = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const shown = HOUSE.filter((piece) => {
      const text = `${piece.name} ${piece.slug} ${piece.does} ${piece.words.join(" ")} ${(piece.also ?? []).join(" ")}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
    return { count: shown.length, list: houseByJob(shown) };
  }, [query]);

  return (
    <PageBody width="full">
      <ScreenHeader description={groups.count === HOUSE.length ? `${HOUSE.length} pieces of the house` : `${groups.count} of ${HOUSE.length}`} />
      <SearchInput
        aria-label="Search the house"
        placeholder="Search by name or by what it does"
        value={query}
        onValueChange={(value) => setParams(value ? { q: value } : {}, { replace: true })}
        shortcut={false}
        className="max-w-md"
      />
      {groups.count === 0 ? (
        <EmptyState
          variant="no-results"
          title="Nothing matches"
          description="Try the job's other words, or search the base components."
          primaryAction={{ label: "Clear the search", onClick: () => setParams({}, { replace: true }) }}
        />
      ) : (
        groups.list.map((group) => (
          <section key={group.job} aria-labelledby={`house-${group.job}`} className="flex flex-col gap-2">
            <h2 id={`house-${group.job}`} className="text-xs font-medium text-ink-tertiary">
              {group.label}
            </h2>
            <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
              {group.pieces.map((piece) => (
                <li key={piece.slug} className="min-w-0 border-b border-hairline">
                  {piece.sample ? (
                    <Link to={housePath(piece)} className="group flex min-w-0 flex-col rounded-md py-2 outline-none focus-visible:shadow-(--shadow-focus)">
                      <span className="truncate text-sm text-ink transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) group-hover:text-ink-secondary">{piece.name}</span>
                      <span className="truncate text-xs text-ink-tertiary">
                        <InlineCode text={piece.does} />
                      </span>
                    </Link>
                  ) : (
                    <div className="flex min-w-0 flex-col py-2" title={houseUsage(piece)}>
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-sm text-ink">{piece.name.startsWith("use") ? piece.name : piece.slug}</span>
                        <Badge size="sm">{piece.name.startsWith("use") ? "Hook" : "Module"}</Badge>
                      </span>
                      <span className="truncate text-xs text-ink-tertiary">
                        <InlineCode text={piece.does} />
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </PageBody>
  );
}
