import { minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Action, type Item, trueUp } from "./ledger";
import { Sheet, Row, Group, Commit } from "./parts";

export interface AnnualSeatTrueUpProps extends Account {
  members: readonly (Item & { ending: boolean })[];
  commitment: number;
  months: number;
  monthlyPrice: number;
  onCharge: Action<{ extra: number; months: number; amount: number }>;
}
export function AnnualSeatTrueUp({ members, commitment, months, monthlyPrice, onCharge, currency, ...sheet }: AnnualSeatTrueUpProps) {
  const s = words.work.money.seats,
    { format } = minorCurrency(currency);
  const { active, extra, amount, ready } = trueUp(members, commitment, months, monthlyPrice);
  const excluded = members.filter((m) => m.ending);
  return (
    <Sheet {...sheet}>
      <Row large label={s.extra}>
        {num(extra)}
      </Row>
      <Group>
        <Row label={s.commit}>{num(commitment)}</Row>
        <Row label={s.active}>{num(active)}</Row>
        {!!excluded.length && (
          <Row label={s.ending} detail={excluded.map((r) => r.label).join(", ")}>
            {num(excluded.length)}
          </Row>
        )}
      </Group>
      <Group>
        <Row label={s.price}>{format(monthlyPrice)}</Row>
        <Row label={s.months}>{num(months)}</Row>
      </Group>
      <Commit
        act={`${s.act} ${format(amount)}`}
        context={`${sheet.label} · ${s.extra}: ${num(extra)} × ${format(monthlyPrice)} · ${s.months}: ${num(months)}`}
        disabled={!ready}
        run={() => onCharge({ extra, months, amount })}
      />
    </Sheet>
  );
}
