import { BlockHeader } from "@/house/layout/block-header";
import { useState } from "react";
import { boardDue } from "./board-model";
import { PipelineBoard, type PipelineStage } from "./pipeline-board";
import { type SalesDeal, dealTotal } from "./sales-model";
import { words } from "@/house/locale";
import { num, minorCurrency } from "@/house/format";
import { Select } from "@/house/controls/select";
import { FilterSelect } from "@/house/layout/filter-select";
import { DatePicker } from "@/house/controls/date-picker";
import { localDay } from "@/house/controls/single-date";
import { AmountInput } from "@/house/controls/amount-input";
import { Dialog } from "@/house/controls/dialog";
import { Input } from "@/stacks/ui/input";
import { Button } from "@/stacks/ui/button";
import { Plus, Search } from "@/house/icons";
import { useAction } from "@/house/assistant/actions";
import { Blank } from "./people-parts";
export interface DealPipelineBoardProps {
  deals: readonly SalesDeal[];
  stages: readonly PipelineStage[];
  wonStage: string;
  owners: readonly string[];
  sizes: readonly { label: string; minimum: number }[];
  /** The board as it is left, and the one deal that moved or was edited: what an API writes. Undo calls it with the deal as it was. */
  onChange: (
    next: readonly SalesDeal[],
    changed?: SalesDeal,
  ) => void | Promise<void>;
  /** Each deal's own page: its card is a link, and dragging still moves it. */
  rowHref?: (deal: SalesDeal) => string;
  /** Go to the new deal's route, with the stage it starts in. */
  onNew?: (stage: string) => void;
  /** Without routes, a new deal and its edits open in a dialog; this gives the blank one. */
  create?: (stage: string) => SalesDeal;
  /** The board is the screen: the page's header names it and holds the act that creates. */
  page?: boolean;
  /** Keep the filters in the address (`useUrlState`), so Back finds the board as it was. */
  filters?: DealFilters;
  onFiltersChange?: (next: DealFilters) => void;
}
export interface DealFilters {
  query: string;
  owner: string;
  size: string;
}
const NONE: DealFilters = { query: "", owner: "", size: "" };
export function DealPipelineBoard({
  deals,
  stages,
  wonStage,
  owners,
  sizes,
  create,
  onChange,
  rowHref,
  onNew,
  page,
  filters,
  onFiltersChange,
}: DealPipelineBoardProps) {
  const w = words.work.people,
    [own, keep] = useState(NONE),
    [draft, edit] = useState<SalesDeal>();
  const { query, owner, size } = filters ?? own,
    narrow = (change: Partial<DealFilters>) =>
      (onFiltersChange ?? keep)({ query, owner, size, ...change });
  const add =
    onNew ?? (create ? (stage: string) => edit(create(stage)) : undefined);
  const { busy, run } = useAction(),
    { unit } = minorCurrency();
  const bands = [...sizes].sort((a, b) => b.minimum - a.minimum);
  const shown = deals.filter(
    (d) =>
      (!owner || d.owner === owner) &&
      (!size || bands.find((s) => s.minimum <= d.amount)?.label === size) &&
      [d.company, d.name, d.id, d.owner]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const open = deals.filter((d) => d.stage !== wonStage);
  function save(next: SalesDeal[], changed?: SalesDeal) {
    void run(
      async () => {
        await onChange(next, changed);
        edit(undefined);
      },
      w.saved,
      () => onChange(deals, deals.find((d) => d.id === changed?.id)),
    );
  }
  const totals = (
    <>
      {w.open} · {num(open.length)} · {dealTotal(open)} · {w.won} ·{" "}
      {dealTotal(deals.filter((d) => d.stage === wonStage))}
    </>
  );
  const options = (names: readonly string[]) =>
    names.map((value) => ({ value, label: value }));
  return (
    <section className="people-work min-w-0 w-full space-y-4 text-body text-ink">
      <header className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3">
        {!page && <BlockHeader title={w.pipeline} line={totals} />}
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <Input
            type="search"
            className="w-full sm:w-52"
            leadingIcon={<Search />}
            placeholder={w.search}
            aria-label={w.search}
            value={query}
            onValueChange={(query) => narrow({ query })}
          />
          <FilterSelect
            label={w.owner}
            all={{ value: "", label: w.owner }}
            options={options(owners)}
            value={owner}
            onValueChange={(owner) => narrow({ owner })}
          />
          <FilterSelect
            label={w.size}
            all={{ value: "", label: w.size }}
            options={options(sizes.map((s) => s.label))}
            value={size}
            onValueChange={(size) => narrow({ size })}
          />
        </div>
        {page ? (
          <p className="text-body text-ink-secondary">{totals}</p>
        ) : (
          add && (
            <Button
              disabled={!stages.length || busy}
              leadingIcon={<Plus />}
              onClick={() => add(stages[0].id)}
            >
              {w.newDeal}
            </Button>
          )
        )}
      </header>
      {(query || owner || size) && (
        <div className="flex items-center gap-2 text-xs text-ink-secondary">
          {num(shown.length)}/{num(deals.length)} {w.deals}
          <Button size="sm" variant="ghost" onClick={() => narrow(NONE)}>
            {w.clear}
          </Button>
        </div>
      )}
      {!shown.length && <Blank />}
      <PipelineBoard
        label={w.pipeline}
        stages={stages.map((s) => ({
          ...s,
          value: dealTotal(shown.filter((d) => d.stage === s.id)),
        }))}
        items={shown}
        itemHref={rowHref}
        editing={{
          columnWidth: 204,
          addInHeader: !page,
          onAdd: add,
          onSelectedChange: rowHref
            ? undefined
            : (id) => edit(deals.find((d) => d.id === id)),
          // A board that is the screen says who, how much and by when, and the one thing in doubt; the rest is on the deal's page.
          card: page ? (d) => ({
            title: d.company,
            detail: [dealTotal([d]), d.close && boardDue(d.close)].filter(Boolean).join(" · "),
            assignee: { name: d.owner },
            labels: d.signal ? [d.signal] : d.label ? [{ label: d.label }] : [],
            quiet: true,
            priority: d.priority,
            due: d.close,
          }) : (d) => ({
            title: `${d.company} · ${d.name}`,
            code: d.id,
            assignee: { name: d.owner },
            labels: [
              ...[dealTotal([d]), d.label].flatMap((label) =>
                label ? [{ label }] : [],
              ),
              ...(d.signal ? [d.signal] : []),
            ],
            comments: d.comments,
            progress: d.progress,
            priority: d.priority,
            due: d.close,
          }),
          onCardsChange: busy
            ? undefined
            : (cards) => {
                const byId = new Map(shown.map((d) => [d.id, d]));
                const ordered = cards.map((c) => ({
                  ...byId.get(c.id)!,
                  stage: c.column,
                }));
                let i = 0;
                save(
                  deals.map((d) => (byId.has(d.id) ? ordered[i++] : d)),
                  ordered.find((d) => byId.get(d.id)!.stage !== d.stage),
                );
              },
        }}
      />
      {draft && (
        <Dialog
          open
          title={draft.id}
          onOpenChange={() => edit(undefined)}
          footer={
            <Button
              disabled={
                busy ||
                !draft.company.trim() ||
                !draft.name.trim() ||
                !draft.owner ||
                draft.amount <= 0
              }
              onClick={() =>
                save(
                  deals.some((d) => d.id === draft.id)
                    ? deals.map((d) => (d.id === draft.id ? draft : d))
                    : [draft, ...deals],
                  draft,
                )
              }
            >
              {w.save}
            </Button>
          }
        >
          <div className="grid gap-3">
            <Input
              label={w.company}
              value={draft.company}
              onValueChange={(company) => edit({ ...draft, company })}
            />
            <Input
              label={w.deal}
              value={draft.name}
              onValueChange={(name) => edit({ ...draft, name })}
            />
            <Select
              label={w.owner}
              options={options(owners)}
              value={draft.owner}
              onValueChange={(owner) => edit({ ...draft, owner })}
            />
            <Select
              label={w.stage}
              options={stages.map((s) => ({ value: s.id, label: s.label }))}
              value={draft.stage}
              onValueChange={(stage) => edit({ ...draft, stage })}
            />
            <AmountInput
              label={w.value}
              value={draft.amount / unit || null}
              onValueChange={(amount) =>
                edit({ ...draft, amount: Math.round((amount ?? 0) * unit) })
              }
            />
            <DatePicker
              label={w.close}
              value={draft.close ? new Date(draft.close + "T12:00:00") : null}
              onValueChange={(d) => edit({ ...draft, close: localDay(d) })}
            />
          </div>
        </Dialog>
      )}
    </section>
  );
}
