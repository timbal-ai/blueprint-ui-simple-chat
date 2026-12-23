import { useState, useRef } from "react";
import { Receipt } from "@/house/icons";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { type Account, type Action, type Category, type Entry, classify, total } from "./ledger";
import { Desk, Surface, Fact, Flag, Head } from "./finance-ui";
import { Commit, Row } from "./parts";

export interface ReceiptPolicyReviewProps extends Account {
  rows: readonly (Entry & { description?: string; policy?: string; category?: Category })[];
  receipt?: { merchant: string; address: string; employee: string; details: string; payment: string };
  approved?: boolean;
  onApprove: Action<{ categories: Record<string, Category>; business: number; personal: number }>;
}
export function ReceiptPolicyReview({ rows, currency, receipt, onApprove, approved, ...desk }: ReceiptPolicyReviewProps) {
  const { receipt: s, common: c, desk: d } = words.work.money,
    { format } = minorCurrency(currency);
  const [manual, set] = useState(new Map<string, Category>());
  const choices = new Map(
    rows.flatMap((r) => {
      const value = manual.get(r.id) ?? r.category;
      return value ? [[r.id, value] as const] : [];
    }),
  );
  const { work, own, ready, pending } = classify(rows, choices);
  const unresolved = rows.filter((r) => !choices.has(r.id));
  const first = useRef<HTMLDivElement>(null);
  return (
    <Desk {...desk}>
      <Surface className="space-y-5">
        <Head icon={Receipt} title={desk.label} note={receipt?.employee}>
          <Flag alert={!!unresolved.length}>{approved ? d.approved : ready ? d.ready : `${num(unresolved.length)} · ${s.pending}`}</Flag>
        </Head>
        <div className="grid gap-4 @3xl:grid-cols-5">
          <div className="space-y-4 rounded-xl bg-surface-sunken p-4 @3xl:col-span-2">
            {receipt && (
              <>
                <div>
                  <h3 className="text-heading font-medium">{receipt.merchant}</h3>
                  <p className="text-xs text-ink-secondary">{receipt.address}</p>
                </div>
                <p>{receipt.details}</p>
              </>
            )}
            <div className="border-y border-dashed border-dash py-2">
              {rows.map((r, i) => (
                <Row key={r.id} label={`${num(i + 1)}. ${r.label}`} detail={r.description}>
                  {format(r.amount)}
                </Row>
              ))}
              {!rows.length && c.empty}
            </div>
            <Row label={c.total} detail={receipt?.payment}>
              <strong className="font-medium">{format(total(rows))}</strong>
            </Row>
          </div>
          <div className="space-y-3 @3xl:col-span-3">
            <h3 className="text-heading font-medium">{d.policy}</h3>
            {rows.map((r, i) => (
              <div
                key={r.id}
                ref={r === unresolved[0] ? first : null}
                data-unassigned={!choices.has(r.id)}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline p-3 data-[unassigned=true]:bg-surface-sunken"
              >
                <div className="min-w-40 flex-1">
                  <div className="text-sm font-medium">
                    {num(i + 1)}. {r.label} · {format(r.amount)}
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary">{r.policy}</p>
                </div>
                <div>
                  <SegmentedControl
                    aria-label={r.label}
                    value={choices.get(r.id) ?? ""}
                    options={[
                      { value: "work", label: s.work, disabled: approved },
                      { value: "own", label: s.own, disabled: approved },
                    ]}
                    onValueChange={(v) => set(new Map(manual).set(r.id, v === "work" ? "work" : "own"))}
                  />
                  <p className="mt-1 text-right text-xs text-ink-secondary">
                    {manual.has(r.id) ? s.manual : r.category ? s.rule : s.pending}
                  </p>
                </div>
              </div>
            ))}
            {!!unresolved.length && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Flag alert>
                  {s.pending} · {format(pending)}
                </Flag>
                <Button variant="secondary" size="sm" onClick={() => first.current?.querySelector("button")?.focus()}>
                  {d.jump} · {unresolved[0].label}
                </Button>
              </div>
            )}
            <div aria-live="polite" className="grid gap-3 @lg:grid-cols-2 border-t border-hairline pt-4">
              <Fact size="display" label={s.refund} value={format(work)} />
              <Fact size="large" label={s.personal} value={format(own)} />
            </div>
          </div>
        </div>
        {!approved && (
          <Commit
            act={`${s.act} ${format(work)}`}
            context={`${desk.label} · ${s.own}: ${format(own)}`}
            disabled={!ready}
            run={() => onApprove({ categories: Object.fromEntries(choices), business: work, personal: own })}
          />
        )}
      </Surface>
    </Desk>
  );
}
