import { CreditCard, Layers, Pencil, Trash, X } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { BlockHeader } from "@/house/layout/block-header";

import { useState } from "react";
import { words } from "@/house/locale";
import { ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { toast } from "@/house/controls/toast";
import { Input } from "@/stacks/ui/input";
import { GlyphButton } from "@/house/controls/glyph-button";

import { dayMonthYear, num } from "@/house/format";
import { type Account, type Action, type Card, type Write, cardName } from "./ledger";
import { Change, Row, Sheet } from "./parts";
export interface PaymentMethodsProps extends Account {
  cards: readonly (Card & { owner?: string; expires?: string; added?: string; last?: string; nickname?: string; expiring?: boolean })[];
  defaultId: string | null;
  address: readonly string[];
  onDefault: Action<string | null>;
  onAdd: Write;
  onRemove?: Action<string>;
  onReplace?: Action<string>;
  onAddress?: Action<string[]>;
  next?: string;
  email?: string;
}
export function PaymentMethods({
  cards,
  defaultId,
  address,
  onDefault,
  onAdd,
  onRemove,
  onReplace,
  onAddress,
  next,
  email,
  ...sheet
}: PaymentMethodsProps) {
  const { billing: b, methods: s, common: c } = words.work.money;
  const [removing, remove] = useState<string>();
  const [id, pick] = useState(""),
    [draft, set] = useState<string[]>();
  const primary = cards.find((x) => x.id === defaultId),
    card = cards.find((x) => x.id === id) ?? primary ?? cards[0];
  return (
    <Sheet
      {...sheet}
      header={
        <BlockHeader
          title={b.payment}
          line={[next, primary && cardName(primary)].filter(Boolean).join(" · ")}
          mark={<CreditCard />}
          aside={
            <div className="flex max-w-full flex-wrap items-center gap-3">
              {" "}
              <Change label={s.add} run={onAdd} />
            </div>
          }
          className="[&>div]:max-w-full"
        />
      }
    >
      <div className="grid gap-5 @2xl:grid-cols-4">
        <div className="space-y-3">
          {card ? (
            <>
              <div className="relative isolate flex aspect-video flex-col justify-between overflow-hidden rounded-2xl bg-ink p-4 text-card">
                <div aria-hidden className="absolute -right-16 -bottom-16 -z-10 grid size-52 place-items-center">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                    <span
                      key={i}
                      className="absolute rounded-full border border-current opacity-20"
                      style={{ width: `${i * 13}%`, height: `${i * 13}%` }}
                    />
                  ))}
                </div>
                <span className="flex items-center justify-between gap-1 text-figure font-medium">
                  {card.nickname ?? card.label}
                  <Layers className="size-5" />
                </span>
                <span aria-hidden className="grid h-5 w-7 grid-cols-3 gap-px overflow-hidden rounded-md border border-current opacity-70">
                  {Array.from({ length: 6 }, (_, i) => (
                    <span key={i} className="bg-current opacity-50" />
                  ))}
                </span>
                <span className="text-sm font-medium">{cardName(card)}</span>
                <span className="text-xs">{card.owner}</span>
              </div>
              <p>{card === primary ? `${s.default} · ${next ?? ""}` : `${b.contact} · ${primary ? cardName(primary) : c.missing}`}</p>
              <div className="border-t border-hairline text-xs">
                {card.last && <Row label={b.last}>{card.last}</Row>}
                {card.expires && <Row label={b.expires}>{card.expires}</Row>}
                {card.added && <Row label={b.added}>{dayMonthYear(card.added)}</Row>}
              </div>
              <div className="flex flex-wrap items-center gap-2 [&_footer]:border-0 [&_footer]:pt-0">
                {card !== primary && <Change primary label={s.use} run={() => onDefault(card.id)} undo={() => onDefault(defaultId)} />}
                {card !== primary && onRemove && (
                  <>
                    <GlyphButton label={b.remove} aria-haspopup="dialog" onClick={() => remove(card.id)}>
                      <Trash />
                    </GlyphButton>
                    <ConfirmDialog
                      open={removing === card.id}
                      onClose={() => remove(undefined)}
                      key={card.id}
                      danger

                      act={b.remove}
                      title={`${b.remove} · ${cardName(card)}?`}
                      onConfirm={async () => {
                        try {
                          await onRemove(card.id);
                        } catch (error) {
                          toast.error(words.confirm.failed);
                          throw error;
                        }
                      }}
                    />
                  </>
                )}
                {card === primary && onReplace && <Change label={b.replace} run={() => onReplace(card.id)} />}
              </div>
            </>
          ) : (
            c.empty
          )}
        </div>
        <div className="space-y-2 @2xl:col-span-3">
          <p className="text-heading font-medium">
            {b.cards} · {num(cards.length)}
          </p>
          {cards.map((x) => (
            <button
              key={x.id}
              aria-pressed={x === card}
              onClick={() => pick(x.id)}
              className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-hairline p-3 text-start hover:bg-fill aria-pressed:border-brand aria-pressed:bg-surface-sunken"
            >
              <span className="grid size-8 place-items-center rounded-lg bg-fill">
                <CreditCard className="size-4" />
              </span>
              <span className="mr-auto">
                <span className="text-sm font-medium text-ink">{cardName(x)}</span>
                <span className="block text-xs text-ink-secondary">{[x.nickname, x.expires].filter(Boolean).join(" · ")}</span>
              </span>
              {x.expiring && <StatusBadge tone="warning">{b.expiring}</StatusBadge>}
              {(x === primary || !x.expiring) && (
                <StatusBadge progress={x === primary ? "complete" : "none"}>{x === primary ? s.default : b.backup}</StatusBadge>
              )}
            </button>
          ))}
          <div className="mt-5 space-y-2 rounded-xl bg-surface-sunken p-4">
            <Row label={<span className="text-heading font-medium text-ink">{s.address}</span>}>
              {onAddress && (
                <GlyphButton
                  label={draft ? b.cancel : b.edit}
                  onClick={() => set(draft ? undefined : address.length ? [...address] : [""])}
                >
                  {draft ? <X /> : <Pencil />}
                </GlyphButton>
              )}
            </Row>
            {draft && onAddress ? (
              <>
                {draft.map((v, i) => (
                  <Input
                    key={i}
                    aria-label={`${s.address} ${num(i + 1)}`}
                    value={v}
                    onValueChange={(value) => set(draft.map((x, j) => (i === j ? value : x)))}
                  />
                ))}
                <Change
                  label={c.save}
                  disabled={draft.some((x) => !x.trim())}
                  run={async () => {
                    await onAddress(draft);
                    set(undefined);
                  }}
                  undo={() => onAddress([...address])}
                />
              </>
            ) : (
              address.map((line, i) => <p key={i}>{line}</p>)
            )}
            {email && (
              <p className="border-t border-hairline pt-3 text-xs">
                {b.email} · {email}
              </p>
            )}
          </div>
        </div>
      </div>
    </Sheet>
  );
}
