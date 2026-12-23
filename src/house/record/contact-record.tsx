import { DropdownMenu } from "@/house/controls/dropdown-menu";
import { GlyphButton } from "@/house/controls/glyph-button";
import { ChevronDown, ChevronRight, ProgressPartial } from "@/house/icons";
import { useRef, useState } from "react";
import {
  shownRows,
  withFilter,
  type TableFilter,
} from "@/house/list/table-filter";
import type { DataTableSort } from "@/house/controls/data-table";
import { TablePanel } from "@/house/list/table-panel";
import { Person, PeoplePanel } from "@/house/list/people-parts";
import { words } from "@/house/locale";
import { dayMonth, num } from "@/house/format";
import { Mail, Phone } from "@/house/icons";
import { useAction } from "@/house/assistant/actions";
import { ActivityTimeline, type ActivityEvent } from "./activity-timeline";
import { PropertiesPanel } from "./properties-panel";
import type { ListAddress } from "@/house/list/use-table-address";
import { RecordLink } from "@/lib/record-link";
import { useMediaQuery } from "@/lib/use-media-query";
function Company({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden
        className="grid size-6 shrink-0 place-items-center rounded-md border border-hairline bg-card text-xs font-medium"
      >
        {name.trim().at(0)}
      </span>
      {name}
    </span>
  );
}
export interface Contact {
  id: string;
  name: string;
  position: string;
  company: string;
  owner: string;
  stage: string;
  tags: readonly string[];
  last: string | null;
  history: ActivityEvent[];
  email: string;
  phone: string;
}
export interface ContactRecordProps {
  contacts: readonly Contact[];
  /** Each contact's own page. The panel beside the list is then a preview with its link; where it does not fit, the row opens the page. */
  rowHref?: (contact: Contact) => string;
  /** The search, filters, order and page in the URL (`useTableAddress({ filters: { owner: "owner", stage: "stage" } })`). */
  address?: ListAddress;
  owners: readonly string[];
  stages: readonly string[];
  tags: readonly string[];
  onChange: (
    contact: Contact,
    patch: Partial<Pick<Contact, "owner" | "stage" | "tags" | "last">>,
  ) => void | Promise<void>;
  onReach: (
    contact: Contact,
    channel: "email" | "phone",
  ) => void | Promise<void>;
}
export function ContactRecord({
  contacts,
  owners,
  stages,
  tags,
  onChange,
  onReach,
  rowHref,
  address,
}: ContactRecordProps) {
  const w = words.work.people,
    [id, pick] = useState(contacts[0]?.id),
    { run, busy } = useAction();
  const detail = useRef<HTMLElement>(null);
  const beside = useMediaQuery("(min-width: 1024px)");
  const [ownQuery, searchFor] = useState("");
  const [ownFilters, filter] = useState<TableFilter[]>([]);
  const [ownSort, order] = useState<DataTableSort>(null);
  const [ownPage, turn] = useState(1);
  const {
    query = "", filters, sort = null, page, onQueryChange, onFiltersChange, onSortChange, onPageChange,
  } = address ?? {
    query: ownQuery, filters: ownFilters, sort: ownSort, page: ownPage,
    onQueryChange: (q: string) => { searchFor(q); turn(1); },
    onFiltersChange: (next: TableFilter[]) => { filter(next); turn(1); },
    onSortChange: (next: DataTableSort) => { order(next); turn(1); },
    onPageChange: turn,
  };
  const search = {
    text: (r: Contact) => [r.name, r.company, r.email, r.position].join(" "),
  };
  const fields = (
    [
      { id: "owner", label: w.owner },
      { id: "stage", label: w.life },
    ] as const
  ).map((field) => ({
    ...field,
    options: [...new Set(contacts.map((r) => r[field.id]))].map((value) => ({
      value,
      label: value,
    })),
    value: (r: Contact) => r[field.id],
  }));
  const sortBy = (r: Contact) =>
    sort?.id === "name"
      ? r.name
      : sort?.id === "company"
        ? r.company
        : (r.last ?? "");
  const found = shownRows([...contacts], {
    search,
    fields,
    filters,
    query,
    sort,
    sortBy,
  });
  const start =
    Math.max(0, Math.min(page, Math.ceil(found.length / 10)) - 1) * 10;
  const visible = found.slice(start, start + 10);
  const c = visible.find((p) => p.id === id) ?? visible[0];
  const options = (items: readonly string[]) =>
    items.map((id) => ({ id, label: id }));
  return (
    <div className="people-work @container w-full text-body text-ink">
      <div className="grid items-start gap-4 @4xl:grid-cols-3">
        <TablePanel
          className="people-contacts @4xl:col-span-2"
          title={<span className="sr-only">{w.contacts}</span>}
          end={
            <>
              {fields.map((field) => {
                const active = filters.find((f) => f.field === field.id);
                return (
                  <DropdownMenu
                    key={field.id}
                    trigger={
                      <>
                        {field.label}
                        <ChevronDown className="size-4 text-ink-secondary" />
                      </>
                    }
                    triggerClassName="inline-flex min-h-9 items-center gap-2 rounded-full border border-hairline px-3 text-body hover:bg-fill"
                    groups={[
                      {
                        items: field.options.map((o) => ({
                          id: o.value,
                          label: o.label,
                          checkbox: true,
                        })),
                      },
                    ]}
                    value={active?.values ?? []}
                    onValueChange={(values) =>
                      onFiltersChange(
                        withFilter(filters, field.id, values, active?.not),
                      )
                    }
                  />
                );
              })}
              <span className="ml-auto text-xs tabular-nums text-ink-secondary">
                {w.contacts} · {num(found.length)}
              </span>
            </>
          }
          id="people-contacts"
          rows={[...contacts]}
          itemLabel={w.contacts}
          getRowId={(r) => r.id}
          openId={c?.id}
          rowHref={beside ? undefined : rowHref}
          onOpen={(r) => {
            pick(r.id);
            if (window.matchMedia("(max-width: 639px)").matches)
              detail.current?.focus();
          }}
          pageSize={10}
          numberedPages
          search={search}
          fields={fields}
          page={page}
          onPageChange={onPageChange}
          query={query}
          onQueryChange={onQueryChange}
          filters={filters}
          onFiltersChange={onFiltersChange}
          sort={sort}
          onSortChange={onSortChange}
          columns={[
            {
              id: "name",
              header: w.name,
              cell: (r) => <Person name={r.name} detail={r.position} />,
              sortValue: (r) => r.name,
            },
            {
              id: "company",
              header: w.company,
              cell: (r) => <Company name={r.company} />,
              sortValue: (r) => r.company,
            },
            {
              id: "owner",
              header: w.owner,
              cell: (r) => <Person quiet name={r.owner} />,
            },
            {
              id: "last",
              header: w.lastContact,
              cell: (r) => (
                <span className="flex items-center justify-between gap-1 text-xs text-ink-secondary">
                  {dayMonth(r.last)}
                  <ChevronRight
                    aria-hidden
                    className="size-4 text-ink-tertiary"
                  />
                </span>
              ),
              sortValue: (r) => r.last ?? "",
            },
          ]}
        />
        {c && (beside || !rowHref) && (
          <aside ref={detail} tabIndex={-1} className="min-w-0 space-y-3">
            <PeoplePanel
              primary
              avatar={c.name}
              title={
                rowHref ? (
                  <RecordLink to={rowHref(c)} className="hover:underline">{c.name}</RecordLink>
                ) : (
                  c.name
                )
              }
              subtitle={`${c.position} · ${c.company}`}
              end={
                <div className="flex items-center gap-1">
                  {(["email", "phone"] as const).map((key) => {
                    const Icon = key === "email" ? Mail : Phone;
                    return (
                      <GlyphButton
                        key={key}
                        label={key === "email" ? w.email : w.call}
                        variant="outline"
                        size="sm"
                        disabled={busy || !c[key]}
                        onClick={() => void run(() => onReach(c, key))}
                      >
                        <Icon className="size-4" />
                      </GlyphButton>
                    );
                  })}
                </div>
              }
            />
            <PropertiesPanel
              key={c.id}
              className="bg-card! shadow-(--shadow-surface) sm:px-5 [&_h3]:text-heading"
              title={w.details}
              reference={c.company}
              fields={[
                {
                  id: "owner",
                  kind: "person",
                  label: w.owner,
                  value: c.owner,
                  options: options(owners),
                  onChange: (owner) => onChange(c, { owner }),
                },
                {
                  id: "stage",
                  kind: "state",
                  label: w.life,
                  value: c.stage,
                  options: options(stages).map((o) => ({
                    ...o,
                    icon: <ProgressPartial className="size-5" />,
                  })),
                  onChange: (stage) => onChange(c, { stage }),
                },
                {
                  id: "tags",
                  kind: "labels",
                  label: w.tags,
                  value: c.tags,
                  options: options(tags),
                  onChange: (tags) => onChange(c, { tags }),
                },
                {
                  id: "last",
                  kind: "date",
                  label: w.lastContact,
                  value: c.last,
                  onChange: (last) => onChange(c, { last }),
                },
                {
                  id: "company",
                  kind: "text",
                  label: w.company,
                  value: <Company name={c.company} />,
                },
              ]}
            />
            <PeoplePanel title={w.activity}>
              <ActivityTimeline label={w.activity} events={c.history} />
            </PeoplePanel>
          </aside>
        )}
      </div>
    </div>
  );
}
