import { minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Action, type OrderLine, matchLine } from "./ledger";
import { Sheet, Row, Group, Commit } from "./parts";

export interface PurchaseOrderMatchProps extends Account {
  /** Outstanding quantities, after any previous releases. */
  line: OrderLine;
  onRelease: Action<{ id: string; units: number; amount: number; held: number }>;
}
export function PurchaseOrderMatch({ line, currency, onRelease, ...sheet }: PurchaseOrderMatchProps) {
  const s = words.work.money.match,
    { format } = minorCurrency(currency);
  const { units, release, hold, ready } = matchLine(line);
  return (
    <Sheet {...sheet}>
      <Row label={line.label} detail={s.price}>
        {format(line.unitPrice)}
      </Row>
      <Group>
        <div className="grid gap-3 @md:grid-cols-3">
          {[line.ordered, line.received, line.billed].map((n, i) => (
            <div key={i}>
              <p className="text-xs text-ink-secondary">{[s.order, s.received, s.invoice][i]}</p>
              <p className="text-2xl font-medium">{num(n)}</p>
              {format(n * line.unitPrice)}
            </div>
          ))}
        </div>
      </Group>
      <Group>
        <Row label={s.hold} alert={hold > 0}>
          {format(hold)}
        </Row>
      </Group>
      <Commit
        act={`${s.act} ${format(release)}`}
        context={`${sheet.label} · ${num(units)} × ${line.label} · ${s.hold}: ${format(hold)}`}
        disabled={!ready}
        run={() => onRelease({ id: line.id, units, amount: release, held: hold })}
      />
    </Sheet>
  );
}
