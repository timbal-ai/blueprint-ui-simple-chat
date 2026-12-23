import { useState, type ReactNode } from "react";
import { RadioGroup } from "@/stacks/ui/radio-group";
import { QuantityStepper } from "@/stacks/ui/quantity-stepper";
import { day, minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { Input } from "@/stacks/ui/input";
import { quote, type Coupon, type Item, type Shipping } from "./commerce";
import { Line, Sheet, Submit, type Commit, type StockProps } from "./fields";

export interface OrderCheckoutProps extends StockProps {
  items: readonly (Item & { image?: ReactNode; stock?: number })[];
  address?: ReactNode;
  payment?: ReactNode;
  editable?: boolean;
  disabled?: boolean;
  shipping: readonly Shipping[];
  /** Public offers only. The server rechecks the cart, code and expected amount. */
  coupons?: readonly Coupon[];
  currency?: string;
  onOrder: Commit<{ shipping: string; code?: string; expectedTotal: number; lines: { id: string; quantity: number }[] }>;
}

export function OrderCheckout({ items: initial, shipping, coupons, currency, onOrder, address, payment, editable, disabled, ...props }: OrderCheckoutProps) {
  const { checkout: t, common: c } = words.work.stock;
  const more = words.parts.commerce.checkout;
  const [counts, setCounts] = useState(new Map<string, number>());
  const items = initial.map(i => ({ ...i, quantity: editable ? counts.get(i.id) ?? i.quantity : i.quantity }));
  const { format } = minorCurrency(currency);
  const [method, setMethod] = useState(shipping[0]?.id);
  const [code, setCode] = useState("");
  const delivery = shipping.find(s => s.id === method) ?? shipping[0];
  const coupon = coupons?.find(o => o.code.toUpperCase() === code.trim().toUpperCase());
  const invalid = !!code.trim() && !coupon;
  const { subtotal, total, savings, valid } = quote(items, delivery?.price, coupon?.percent);
  return <Sheet {...props} empty={!items.length || !delivery} detail={<span className="text-ink-secondary">{t.item} · {num(items.reduce((sum, i) => sum + i.quantity, 0))}</span>}>
    <div className="grid gap-5 p-4 @2xl:grid-cols-2">
    <div className="min-w-0 space-y-4">
    <ul className="divide-y divide-hairline">
      {items.map(i => <li key={i.id} className="flex items-start gap-3 py-3 first:pt-0">
        {i.image && <div className="size-14 shrink-0 overflow-hidden rounded-xl">{i.image}</div>}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap justify-between gap-1"><span>{i.label}</span><span>{format(i.price * i.quantity)}</span></div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-ink-secondary">{!editable && `${num(i.quantity)} × `}{format(i.price)}</p>
            {editable && <QuantityStepper aria-label={i.label} size="sm" min={1} max={i.stock} value={i.quantity}
              className="max-sm:h-12! max-sm:[&_button]:size-11!" onValueChange={n => setCounts(prev => new Map(prev).set(i.id, n))} />}
          </div>
        </div>
      </li>)}
    </ul>
      {coupons?.length ? <Input label={t.code} value={code} onValueChange={setCode}
        error={invalid ? t.invalid : undefined} /> : null}
    </div>
    <div className="min-w-0 space-y-4 @2xl:border-l @2xl:border-hairline @2xl:pl-5">
      {address && <div><h4 className="mb-1 font-medium">{more.address}</h4><div className="text-ink-secondary">{address}</div></div>}
      <RadioGroup label={t.delivery} value={delivery?.id} onValueChange={setMethod}
        options={shipping.map(s => ({ value: s.id, label: s.label, description: [day(s.arrives), s.carrier].filter(Boolean).join(" · "), meta: s.price ? format(s.price) : more.free }))} />
      {payment && <div><h4 className="mb-2 font-medium">{more.payment}</h4>{payment}</div>}
    <dl className="space-y-2 border-t border-hairline pt-3 text-ink-secondary" aria-live="polite">
      <div className="flex justify-between"><dt>{t.item}</dt><dd>{format(subtotal)}</dd></div>
      {coupon && <div className="flex justify-between"><dt>{t.savings} · {coupon.code}</dt><dd>{format(-savings)}</dd></div>}
      <div className="flex justify-between"><dt>{t.delivery}</dt><dd>{format(delivery?.price)}</dd></div>
    </dl>
    </div>
    </div>
    <Line>
      <span className="text-heading font-medium">{c.total} · {format(total)}</span>
      <Submit act={t.pay} detail={delivery ? `${format(total)} · ${delivery.label} · ${day(delivery.arrives)}` : ""}
        disabled={!!disabled || !valid || invalid || items.some(i => i.stock !== undefined && i.quantity > i.stock)}
        onConfirm={() => onOrder({ shipping: delivery.id, code: coupon?.code, expectedTotal: total, lines: items.map(({ id, quantity }) => ({ id, quantity })) })} />
    </Line>
  </Sheet>;
}
