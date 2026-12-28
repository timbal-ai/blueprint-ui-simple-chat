import { Meter } from "@/house/figures/marks";
import { GlyphButton } from "@/house/controls/glyph-button";
import { Copy, Clock, Mail, MapPin, Calendar } from "@/house/icons";
import { groupBoard } from "./board-model";
import { useState } from "react";
import { OrgChart, type OrgPerson } from "./org-chart";
import { words } from "@/house/locale";
import { formatFor, num, monthName } from "@/house/format";
import { config } from "@/app/config";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Input } from "@/stacks/ui/input";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { useAction } from "@/house/assistant/actions";
import { Blank, PeoplePanel, Person } from "./people-parts";
import { reportPath } from "./people-model";
import { PropertiesPanel } from "@/house/record/properties-panel";
import { RecordLink } from "@/lib/record-link";
import { usePreview } from "./use-preview";
export interface DirectoryPerson {
  id: string;
  manager?: string;
  name: string;
  role: string;
  team: string;
  zone: string;
  location: string;
  start: string;
  email: string;
}
export type DirectoryFilters = { query: string; mode: string; selected?: string; whole?: boolean };
export interface OrgDirectoryProps {
  /** Link the preview name, or each person where the preview would stack. */
  rowHref?: (person: DirectoryPerson) => string;
  /** Keep the directory counts under the page's own heading. */
  page?: boolean;
  /** Restore the search, view and focused branch on Back. */
  filters?: DirectoryFilters;
  /** Save the directory view in the address. */
  onFiltersChange?: (filters: DirectoryFilters) => void;
  people: readonly DirectoryPerson[];
  initialId?: string;
  now: string;
}
export function OrgDirectory({ people, initialId, now, page, rowHref, filters, onFiltersChange }: OrgDirectoryProps) {
  const { frame, direct } = usePreview<HTMLElement>(!!rowHref, 56);
  const w = words.work.people,
    [own, set] = useState<DirectoryFilters>({ query: "", mode: "team" }),
    { selected = initialId, query, mode, whole = false } = filters ?? own,
    { run } = useAction();
  function change(patch: Partial<DirectoryFilters>) {
    const next = { query, mode, selected, whole, ...patch };
    set(next);
    onFiltersChange?.(next);
  }
  const matched = people.filter((p) =>
    [p.name, p.role, p.team, p.location, p.email]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );
  const person = matched.find((p) => p.id === selected) ?? matched[0];
  const teams = groupBoard(
    matched.filter((p) => p.manager),
    (p) => p.team,
  );
  const peers = (id: string) => people.filter((p) => p.manager === id);
  const line = reportPath(people, person?.id);
  function tree(p: DirectoryPerson, seen: string[] = []): OrgPerson {
    return {
      ...p,
      reports: peers(p.id)
        .filter((r) => !seen.includes(r.id))
        .map((r) => tree(r, [...seen, p.id])),
    };
  }
  // Keep the selected person's manager and direct reports legible at normal zoom.
  function chart(focus: DirectoryPerson) {
    if (whole) return people.filter((p) => !p.manager).map((p) => tree(p));
    const manager = line.at(-2);
    const branch = tree(focus);
    return manager ? [{ ...manager, reports: [branch] }] : [branch];
  }
  function view(id: string) {
    change({ query: rowHref && matched.some((p) => p.id === id) ? query : "", whole: false, selected: id });
  }
  function row(p: DirectoryPerson) {
    const look = "block min-h-11 w-full rounded-xl px-2 py-2 text-left hover:bg-fill-hover aria-pressed:bg-fill";
    if (direct && rowHref) return (
      <RecordLink key={p.id} to={rowHref(p)} className={look}>
        <Person name={p.name} detail={p.role} />
      </RecordLink>
    );
    return (
      <button
        key={p.id}
        className={look}
        aria-pressed={p === person}
        onClick={() => view(p.id)}
      >
        <Person name={p.name} detail={p.role} />
      </button>
    );
  }
  function local() {
    try {
      return formatFor({
        words,
        currency: config.currency,
        timeZone: person.zone,
      }).time(now);
    } catch {
      return "—";
    }
  }
  return (
    <section ref={frame} className="people-work @container w-full min-w-0 space-y-5 text-body text-ink">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {!page && <h3 className="text-heading font-medium">{w.directory}</h3>}
          <p className="text-xs text-ink-secondary">
            {w.people} {num(matched.length)} · {w.teams} {num(teams.size)} ·{" "}
            {w.zones} {num(new Set(matched.map((p) => p.zone)).size)}
          </p>
        </div>
        <div className="w-full sm:w-72">
          <Input
            type="search"
            aria-label={w.find}
            placeholder={w.find}
            value={query}
            onValueChange={(query) => change({ query })}
          />
        </div>
        <SegmentedControl
          aria-label={w.directory}
          value={mode}
          onValueChange={(mode) => change({ mode, whole: false })}
          options={[
            { value: "team", label: w.teams },
            { value: "chart", label: w.chart },
          ]}
        />
      </header>
      {!person ? (
        <Blank />
      ) : (
        <div className="grid items-start gap-4 @4xl:grid-cols-3">
          <div className="min-w-0 space-y-3 @4xl:col-span-2">
            {mode === "chart" ? (
              <div className="space-y-2">
                <OrgChart
                  embedded
                  key={`${person.id}-${whole}`}
                  people={chart(person)}
                  label={w.chart}
                  initialSearch={person.name}
                  initialCollapsed={people
                    .filter(
                      (p) =>
                        !line.includes(p) ||
                        (whole && p === person && p.manager),
                    )
                    .map((p) => p.id)}
                  onPerson={view}
                  personHref={direct && rowHref ? (id) => rowHref(people.find((p) => p.id === id)!) : undefined}
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => change({ whole: !whole })}
                >
                  {whole
                    ? person.name
                    : `${w.all} · ${num(people.length)} ${w.people}`}
                </Button>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-4 rounded-xl bg-surface-sunken px-3 py-2">
                  <div>{matched.filter((p) => !p.manager).map(row)}</div>
                  <div className="flex grow flex-wrap gap-3">
                    {Array.from(teams, ([name, list]) => (
                      <div key={name} className="grow space-y-1 text-xs">
                        {name} · {num(list.length)}
                        <Meter className="h-1 w-full" value={list.length} max={matched.length} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid gap-3 @lg:grid-cols-2 @3xl:grid-cols-4">
                  {Array.from(teams, ([name, list]) => (
                    <section key={name}>
                      <h4 className="border-b border-hairline px-2 pb-2 font-medium">
                        {name} · {num(list.length)}
                      </h4>
                      {list.map((p) => (
                        <div
                          key={p.id}
                          className={
                            reportPath(people, p.id).length > 2
                              ? "pl-2"
                              : undefined
                          }
                        >
                          {row(p)}
                        </div>
                      ))}
                    </section>
                  ))}
                </div>
              </>
            )}
          </div>
          {!direct && <PeoplePanel
            primary
            title={rowHref ? <RecordLink to={rowHref(person)} className="hover:underline">{person.name}</RecordLink> : person.name}
            avatar={person.name}
            subtitle={`${person.team} · ${person.role}`}
          >
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() => change({ whole: false, mode: mode === "team" ? "chart" : "team" })}
              >
                {mode === "team" ? w.chart : w.teams}
              </Button>
              <GlyphButton
                label={`${w.copy} · ${w.email}`}
                size="sm"
                variant="outline"
                onClick={() =>
                  void run(
                    () => navigator.clipboard.writeText(person.email),
                    w.copied,
                  )
                }
              >
                <Copy className="size-4" />
              </GlyphButton>
            </div>
            <PropertiesPanel
              className="bg-card! border border-hairline [&_h3]:text-heading"
              title={w.details}
              fields={[
                {
                  id: "mail",
                  kind: "text",
                  label: w.email,
                  value: (
                    <span className="flex items-center gap-1.5">
                      <Mail className="size-4 shrink-0 text-ink-secondary" />
                      {person.email}
                    </span>
                  ),
                },
                {
                  id: "time",
                  kind: "text",
                  label: w.local,
                  value: (
                    <span className="flex items-center gap-1.5">
                      <Clock className="size-4 shrink-0 text-ink-secondary" />
                      {local()}
                    </span>
                  ),
                },
                {
                  id: "location",
                  kind: "text",
                  label: w.based,
                  value: (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="size-4 shrink-0 text-ink-secondary" />
                      {person.location}
                    </span>
                  ),
                },
                {
                  id: "joined",
                  kind: "text",
                  label: w.joined,
                  value: (
                    <span className="flex items-center gap-1.5">
                      <Calendar className="size-4 shrink-0 text-ink-secondary" />
                      {monthName(person.start)}
                    </span>
                  ),
                },
              ]}
            />
            <div>
              <h4 className="text-xs text-ink-secondary">{w.chart}</h4>
              {line.map(row)}
            </div>
            {!!peers(person.id).length && (
              <div className="border-t border-hairline pt-3">
                <h4 className="text-xs text-ink-secondary">
                  {w.reports} · {num(peers(person.id).length)}
                </h4>
                <div className="flex flex-wrap">
                  {peers(person.id).map((p) => (
                    <button
                      className="grid size-11 place-items-center rounded-full hover:bg-fill"
                      key={p.id}
                      aria-label={p.name}
                      onClick={() => view(p.id)}
                    >
                      <Avatar name={p.name} size="sm" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </PeoplePanel>}
        </div>
      )}
    </section>
  );
}
