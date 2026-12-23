import { dayMonthYear, num } from "@/house/format";
import { words } from "@/house/locale";
import { type Account, type Item } from "./ledger";
import { Row, Sheet, Group, Gauge } from "./parts";

export interface PlanAndUsageProps extends Account {
  renewal: string;
  seats: { used: number; limit: number };
  usage: readonly (Item & { used: number; limit: number; unit: string })[];
  storage: readonly (Item & { gb: number })[];
}
export function PlanAndUsage({ renewal, seats, usage, storage, ...sheet }: PlanAndUsageProps) {
  const s = words.work.money.usage;
  const sum = storage.reduce((v, r) => v + r.gb, 0);
  return (
    <Sheet {...sheet}>
      <Row label={s.renew}>{dayMonthYear(renewal)}</Row>
      <Group label={s.cycle}>
        <Gauge label={s.seats} value={seats.used} max={seats.limit}>
          {num(seats.used)} / {num(seats.limit)}
        </Gauge>
        {usage.map((r) => (
          <Gauge key={r.id} label={r.label} value={r.used} max={r.limit}>
            {num(r.used, 2)} / {num(r.limit, 2)} {r.unit}
          </Gauge>
        ))}
      </Group>
      {!!storage.length && (
        <Group label={`${s.storage} · ${num(sum, 2)} GB`}>
          {storage.map((r) => (
            <Gauge key={r.id} label={r.label} value={r.gb} max={sum}>
              {num(r.gb, 2)} GB
            </Gauge>
          ))}
        </Group>
      )}
    </Sheet>
  );
}
