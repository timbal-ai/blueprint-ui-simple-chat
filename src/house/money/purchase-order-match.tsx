import { useState } from "react";
import { minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { ClipboardCheck } from "@/house/icons";
import { type Account, type Action, type OrderLine, matchLine } from "./ledger";
import { Desk, Surface, Flag, Fact, Head } from "./finance-ui";
import { Commit } from "./parts";

export interface PurchaseOrderMatchProps extends Account {
  line: OrderLine;
  documents?: readonly [string, string, string];
  previewMissing?: boolean;
  onRelease: Action<{ id: string; units: number; amount: number; held: number }>;
}
export function PurchaseOrderMatch({ line, currency, documents, previewMissing, onRelease, ...desk }: PurchaseOrderMatchProps) {
  const { desk: s, match: m } = words.work.money,
    { format } = minorCurrency(currency);
  const [missing, toggle] = useState(false);
  const received = missing ? 0 : line.received;
  const { units, release, hold, ready } = matchLine({ ...line, received });
  const held = line.billed - units;
  const checks = [
    line.id,
    received < line.ordered ? `${num(line.ordered - received)} · ${s.short}` : m.received,
    held ? `${num(held)} · ${s.excess}` : s.matched,
  ];
  return (
    <Desk {...desk}>
      <Surface className="space-y-5">
        <Head icon={ClipboardCheck} title={desk.label} note={`${line.label} · ${line.id}`}>
          <Flag alert={!!held && !missing}>{missing ? s.pending : held ? checks[2] : s.matched}</Flag>
        </Head>
        <div className="grid gap-4">
          <div className="rounded-xl bg-surface-sunken p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium">
                {m.price} · {format(line.unitPrice)}
              </span>
              {previewMissing && (
                <Button size="sm" variant="secondary" onClick={() => toggle(!missing)}>
                  {missing ? s.restore : s.missing}
                </Button>
              )}
            </div>
            <div className="hidden grid-cols-6 gap-2 pb-2 text-xs text-ink-secondary @2xl:grid">
              <span className="col-span-2">{s.document}</span>
              <span className="text-right">{s.units}</span>
              <span className="text-right">{words.work.money.common.amount}</span>
              <span className="col-span-2 pl-3">{s.check}</span>
            </div>
            {[line.ordered, received, line.billed].map((n, i) => (
              <div key={i} className="grid grid-cols-2 items-center gap-2 border-t border-hairline py-3 @2xl:grid-cols-6">
                <div className="col-span-2 text-sm font-medium">
                  {[m.order, m.received, m.invoice][i]}
                  <div className="text-xs font-normal text-ink-secondary">
                    {missing && i === 1 ? words.work.money.common.missing : documents?.[i]}
                  </div>
                </div>
                <span className="@2xl:text-right">
                  {missing && i === 1 ? "—" : num(n)} <span className="@2xl:hidden">{s.units}</span>
                </span>
                <span className="text-right">{missing && i === 1 ? "—" : format(n * line.unitPrice)}</span>
                <div className="col-span-2 @2xl:pl-3">
                  {missing && i > 0 ? (
                    <Flag>{s.pending}</Flag>
                  ) : (
                    <Flag alert={i === 1 ? received < line.ordered : i === 2 && !!held}>{checks[i]}</Flag>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="grid gap-4 rounded-xl border border-hairline px-4 py-5 @lg:grid-cols-2">
            <Fact
              size="display"
              label={words.work.money.finance.dueNow}
              value={format(release)}
              note={`${num(units)} × ${format(line.unitPrice)}`}
            />
            <div>
              <Fact size="large" label={m.hold} value={format(hold)} note={`${num(held)} × ${format(line.unitPrice)}`} />
            </div>
            <p className="text-body text-ink-secondary @lg:col-span-2">
              {missing ? words.work.money.awaitingDelivery : `${m.invoice} · ${format(line.billed * line.unitPrice)}`}
            </p>
          </div>
        </div>
        <Commit
          act={release > 0 ? `${m.act} ${format(release)}` : m.act}
          context={`${desk.label} · ${num(units)} × ${line.label} · ${m.hold}: ${format(hold)}`}
          disabled={!ready}
          run={() => onRelease({ id: line.id, units, amount: release, held: hold })}
        />
      </Surface>
    </Desk>
  );
}
