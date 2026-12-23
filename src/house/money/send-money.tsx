import { useState } from "react";
import { minorCurrency, dayMonth, num } from "@/house/format";
import { words } from "@/house/locale";
import { matchesWords } from "@/house/list/table-filter";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { RadioGroup } from "@/stacks/ui/radio-group";
import { CreditCard, Search, ArrowUpRight } from "@/house/icons";
import { type Account, type Action, type Item, type Entry, type Due, parseUnits, unitText } from "./ledger";
import { Commit, Row } from "./parts";
import { Desk, Surface, Head, Fact, Flag, MoneyInput } from "./finance-ui";
import { funding } from "./finance-model";

export interface SendMoneyProps extends Account {
  recipients: readonly (Item & { detail?: string })[];
  sources: readonly (Entry & { feeBps?: number; arrival?: string })[];
  recent?: readonly (Due & { note?: string })[];
  onSend: Action<{ recipient: string; source: string; amount: number; fee?: number; note?: string }>;
}
export function SendMoney({ recipients, sources, currency, onSend, recent, ...desk }: SendMoneyProps) {
  const { send: s, desk: d, common: c, swap } = words.work.money;
  const [id, pick] = useState(""),
    [source, choose] = useState(""),
    [raw, set] = useState(""),
    [note, edit] = useState(""),
    [query, search] = useState("");
  const person = recipients.find((r) => r.id === id),
    account = sources.find((r) => r.id === source) ?? sources[0];
  const { unit, format } = minorCurrency(currency),
    digits = Math.log10(unit),
    amount = parseUnits(raw, digits) ?? 0;
  const { fee, cost, max, ready } = funding(amount, account?.feeBps ?? 0, account?.amount ?? 0);
  const found = recipients.filter((r) => matchesWords(`${r.label} ${r.detail ?? ""}`, query));
  if (!account || !recipients.length)
    return (
      <Desk {...desk}>
        <Surface>{c.missing}</Surface>
      </Desk>
    );
  return (
    <Desk {...desk}>
      <Head icon={ArrowUpRight} title={desk.label} note={`${s.to} · ${person?.label ?? d.search}`} />
      <div className="grid gap-4 @2xl:grid-cols-2">
        <Surface className="space-y-4">
          <Input label={s.to} placeholder={d.search} value={query} onValueChange={search} leadingIcon={<Search />} />
          {found.length ? (
            <div className="max-h-112 overflow-y-auto p-1">
              <RadioGroup
                aria-label={s.to}
                value={id}
                onValueChange={pick}
                options={found.map((r) => ({
                  value: r.id,
                  label: (
                    <span className="flex items-center gap-3 py-2">
                      <Avatar name={r.label} />
                      <span className="text-sm font-medium">
                        {r.label}
                        <span className="block text-xs text-ink-secondary">{r.detail}</span>
                      </span>
                    </span>
                  ),
                }))}
              />
            </div>
          ) : (
            <p className="flex min-h-80 items-center justify-center text-center text-ink-secondary">
              {c.empty} · {query}
            </p>
          )}
        </Surface>
        <div className="min-w-0 space-y-4">
          <Surface className="space-y-3">
            <MoneyInput
              centered
              label={c.amount}
              raw={raw}
              display={format(amount)}
              set={set}
              error={amount > max ? c.over : raw && parseUnits(raw, digits) === null ? c.invalid : undefined}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
              {c.balance} · {format(account.amount)}
              <Button variant="secondary" size="sm" onClick={() => set(unitText(max, digits))}>
                {d.max}
              </Button>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {[15, 35, 75].map((n) => (
                <Button key={n} variant="secondary" size="sm" disabled={n * unit > max} onClick={() => set(unitText(n * unit, digits))}>
                  {format(n * unit)}
                </Button>
              ))}
            </div>
            <Input aria-label={d.memo} placeholder={d.memo} value={note} maxLength={140} onValueChange={edit} />
          </Surface>
          <Surface>
            <RadioGroup
              layout="cards"
              label={c.card}
              value={account.id}
              onValueChange={choose}
              options={sources.map((r) => ({
                value: r.id,
                label: (
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <CreditCard className="size-4" />
                    {r.label}
                  </span>
                ),
                description: [`${swap.fee} · ${num((r.feeBps ?? 0) / 100, 2)}%`, r.arrival].filter(Boolean).join(" · "),
              }))}
            />
          </Surface>
        </div>
        <Surface className="space-y-3 [&_footer>button]:w-full">
          <div className="flex flex-wrap justify-between gap-2">
            <h3 className="text-heading font-medium">{d.review}</h3>
            <Flag>{person && ready ? d.ready : d.draft}</Flag>
          </div>
          <div className="flex items-center gap-2">
            <Avatar name={person?.label} />
            {person?.label ?? d.search}
          </div>
          <div>
            <Row label={c.amount}>{format(amount)}</Row>
            <Row label={swap.fee}>{format(fee)}</Row>
            <Row label={s.from}>{account.label}</Row>
            {account.arrival && <Row label={d.arrival}>{account.arrival}</Row>}
          </div>
          <Fact label={c.total} value={format(cost)} note={`${d.after} · ${format(account.amount - cost)}`} />
          <Commit
            key={id + account.id}
            act={amount > 0 ? `${s.act} ${format(amount)}` : s.act}
            context={`${person?.label} · ${account.label} · ${c.total}: ${format(cost)} · ${note}`}
            disabled={!ready || !person}
            run={async () => {
              await onSend({ recipient: id, source: account.id, amount, fee, note });
              set("");
              edit("");
              pick("");
              search("");
            }}
          />
        </Surface>
        {recent && (
          <Surface className="self-start">
            <h3 className="mb-2 text-heading font-medium">{d.recent}</h3>
            {!recent.length && c.empty}
            {recent.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center gap-3 border-t border-hairline py-3">
                <Avatar name={r.label} />
                <div className="min-w-24 flex-1">
                  {r.label}
                  <div className="text-xs text-ink-secondary">
                    {dayMonth(r.date)} · {r.note}
                  </div>
                </div>
                <span className={r.amount > 0 ? "text-success font-medium" : "font-medium"}>
                  {r.amount > 0 ? "+" : ""}
                  {format(r.amount)}
                </span>
              </div>
            ))}
          </Surface>
        )}
      </div>
    </Desk>
  );
}
