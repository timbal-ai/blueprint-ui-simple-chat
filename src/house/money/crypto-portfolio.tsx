import { dateTime, minorCurrency, pct } from "@/house/format";
import { words } from "@/house/locale";
import { total, type Account, type Entry } from "./ledger";
import { Sheet, Row, History, Group, Gauge, type Point } from "./parts";

/** Replace prices and asOf together on each quote tick. */
export interface CryptoPortfolioProps extends Account {
  holdings: readonly Entry[];
  history: readonly Point[];
  prices: readonly Entry[];
  asOf: string;
}
export function CryptoPortfolio({ holdings, history, prices, asOf, currency, ...sheet }: CryptoPortfolioProps) {
  const { portfolio: s, common: c } = words.work.money;
  const sum = total(holdings),
    { format } = minorCurrency(currency);
  return (
    <Sheet {...sheet}>
      <Row large label={c.total}>
        {format(sum)}
      </Row>
      <History points={history} currency={currency} />
      <Group label={s.assets}>
        {holdings.map((r) => (
          <Gauge key={r.id} label={r.label} value={r.amount} max={sum}>
            {pct(sum ? r.amount / sum : 0)} · {format(r.amount)}
          </Gauge>
        ))}
        {!holdings.length && c.empty}
      </Group>
      {!!prices.length && (
        <Group label={s.watch}>
          {prices.map((p) => (
            <Row key={p.id} label={p.label}>
              {format(p.amount)}
            </Row>
          ))}
          <p className="mt-2 text-xs text-ink-secondary">
            {s.asOf} {dateTime(asOf)}
          </p>
        </Group>
      )}
    </Sheet>
  );
}
