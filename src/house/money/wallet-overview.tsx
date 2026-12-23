import { dayMonthYear, minorCurrency } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Due, type Card, cardName, total } from "./ledger";
import { Sheet, Row, Group } from "./parts";

export interface WalletOverviewProps extends Account {
  balance: number;
  cards: readonly Card[];
  bills: readonly Due[];
  payouts: readonly Due[];
}
export function WalletOverview({ balance, cards, bills, payouts, currency, ...sheet }: WalletOverviewProps) {
  const { wallet: s, common: c } = words.work.money,
    { format } = minorCurrency(currency);
  return (
    <Sheet {...sheet}>
      <Row large label={c.balance}>
        {format(balance)}
      </Row>
      {!!cards.length && (
        <Group label={s.cards}>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {cards.map((card) => (
              <span key={card.id}>{cardName(card)}</span>
            ))}
          </div>
        </Group>
      )}
      <div className="grid gap-5 @xl:grid-cols-2">
        {[bills, payouts].map(
          (rows, i) =>
            !!rows.length && (
              <Group key={i}>
                <Row label={i ? s.payouts : s.bills}>{format(total(rows))}</Row>
                {rows.map((row) => (
                  <Row label={row.label} detail={dayMonthYear(row.date)} key={row.id}>
                    {format(row.amount)}
                  </Row>
                ))}
              </Group>
            ),
        )}
      </div>
    </Sheet>
  );
}
