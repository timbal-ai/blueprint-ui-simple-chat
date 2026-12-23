import { BlockHeader } from "@/house/layout/block-header";
import { useState } from "react";
import { PipelineBoard, type PipelineStage } from "./pipeline-board";
import { type SalesDeal, dealTotal } from "./sales-model";
import { words } from "@/house/locale";
import { num, minorCurrency } from "@/house/format";
import { Select } from "@/house/controls/select";
import { DatePicker } from "@/house/controls/date-picker";
import { localDay } from "@/house/controls/single-date";
import { AmountInput } from "@/house/controls/amount-input";
import { Dialog } from "@/house/controls/dialog";
import { Input } from "@/stacks/ui/input";
import { Button } from "@/stacks/ui/button";
import { Plus } from "@/house/icons";
import { useAction } from "@/house/assistant/actions";
import { Blank } from "./people-parts";
export interface DealPipelineBoardProps {
  deals: readonly SalesDeal[];
  stages: readonly PipelineStage[];
  wonStage: string;
  owners: readonly string[];
  sizes: readonly { label: string; minimum: number }[];
  create: (stage: string) => SalesDeal;
  onChange: (next: readonly SalesDeal[]) => void | Promise<void>;
}
export function DealPipelineBoard({
  deals,
  stages,
  wonStage,
  owners,
  sizes,
  create,
  onChange,
}: DealPipelineBoardProps) {
  const w = words.work.people,
    [query, search] = useState(""),
    [owner, setOwner] = useState(""),
    [size, setSize] = useState(""),
    [draft, edit] = useState<SalesDeal>();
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
  function save(next: SalesDeal[]) {
    void run(
      async () => {
        await onChange(next);
        edit(undefined);
      },
      w.saved,
      () => onChange(deals),
    );
  }
  const options = (names: readonly string[]) =>
    names.map((value) => ({ value, label: value }));
  return (
    <section className="people-work min-w-0 w-full space-y-4 text-body text-ink">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <BlockHeader
          title={w.pipeline}
          line={
            <>
              {w.open} · {num(open.length)} · {dealTotal(open)} · {w.won} ·{" "}
              {dealTotal(deals.filter((d) => d.stage === wonStage))}
            </>
          }
        />
        <div className="grid w-full items-center gap-2 sm:w-auto sm:grid-cols-3">
          <Input
            type="search"
            placeholder={w.search}
            aria-label={w.search}
            value={query}
            onValueChange={search}
          />
          <Select
            aria-label={w.owner}
            options={[{ value: "", label: w.owner }, ...options(owners)]}
            value={owner}
            onValueChange={setOwner}
          />
          <Select
            aria-label={w.size}
            options={[
              { value: "", label: w.size },
              ...options(sizes.map((s) => s.label)),
            ]}
            value={size}
            onValueChange={setSize}
          />
        </div>
        <Button
          disabled={!stages.length || busy}
          leadingIcon={<Plus />}
          onClick={() => edit(create(stages[0].id))}
        >
          {w.newDeal}
        </Button>
      </header>
      {(query || owner || size) && (
        <div className="flex items-center gap-2 text-xs text-ink-secondary">
          {num(shown.length)}/{num(deals.length)} {w.deals}
          {(query || owner || size) && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                search("");
                setOwner("");
                setSize("");
              }}
            >
              {w.clear}
            </Button>
          )}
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
        editing={{
          columnWidth: 204,
          onAdd: (id) => edit(create(id)),
          onSelectedChange: (id) => edit(deals.find((d) => d.id === id)),
          card: (d) => ({
            title: `${d.company} · ${d.name}`,
            code: d.id,
            assignee: { name: d.owner },
            labels: [dealTotal([d]), d.label].flatMap((label) =>
              label ? [{ label }] : [],
            ),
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
                save(deals.map((d) => (byId.has(d.id) ? ordered[i++] : d)));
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
