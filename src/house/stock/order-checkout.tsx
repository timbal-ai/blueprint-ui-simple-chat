import { BlockHeader } from "@/house/layout/block-header";
import { StatusBadge } from "@/house/state/status-badge";
import { Cart } from "@/house/icons";
import { useState, type ReactNode } from "react";
import { RadioGroup } from "@/stacks/ui/radio-group";
import { CartItem } from "./cart-item";
import { Offer, Totals } from "./product-catalog";
import { day, minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { bill, type Coupon, type Item, type Shipping } from "./commerce";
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
  basisPoints?: number;
  initialCode?: string;
  onOrder: Commit<{ shipping: string; code?: string; expectedTotal: number; lines: { id: string; quantity: number }[] }>;
}

export function OrderCheckout({
  items: initial,
  shipping,
  coupons,
  currency,
  onOrder,
  address,
  payment,
  editable,
  disabled,
  initialCode,
  basisPoints,
  ...props
}: OrderCheckoutProps) {
  const { checkout: t, common: c } = words.work.stock;
  const more = words.parts.commerce.checkout;
  const [counts, setCounts] = useState(new Map<string, number>());
  const items = initial
    .map((i) => ({ ...i, quantity: editable ? (counts.get(i.id) ?? i.quantity) : i.quantity }))
    .filter((i) => i.quantity > 0);
  const { format } = minorCurrency(currency);
  const [method, setMethod] = useState(shipping[0]?.id);
  const [code, setCode] = useState(initialCode);
  const delivery = shipping.find((s) => s.id === method) ?? shipping[0];
  const coupon = coupons?.find((o) => o.code === code);
  const value = bill(items, delivery?.price, coupon, basisPoints);
  if (!initial.length || !delivery)
    return (
      <Sheet {...props} empty>
        {null}
      </Sheet>
    );
  return (
    <div className={`@container space-y-4 text-body ${props.className ?? ""}`}>
      <BlockHeader
        mark={<Cart />}
        title={props.label}
        line={props.subtitle}
        state={<StatusBadge>{words.work.stock.shop.secure}</StatusBadge>}
      />
      <div className="grid gap-4 @3xl:grid-cols-3">
        <div className="min-w-0 space-y-4 @3xl:col-span-2">
          <Sheet label={t.item} className="max-w-none" detail={format(value.subtotal)}>
            <div className="divide-y divide-hairline px-4">
              {items.map((i) =>
                editable ? (
                  <CartItem
                    key={i.id}
                    {...i}
                    className="[&>div:first-child:not(.flex-1)]:size-20"
                    currency={currency}
                    onQuantity={(n) => setCounts((prev) => new Map(prev).set(i.id, n))}
                  />
                ) : (
                  <Line key={i.id}>
                    <span className="text-sm font-medium">
                      {i.label} × {num(i.quantity)}
                    </span>
                    {format(i.price * i.quantity)}
                  </Line>
                ),
              )}
              {!items.length && (
                <Line>
                  {c.empty}
                  <Button variant="outline" disabled={!initial.length} onClick={() => setCounts(new Map())}>
                    {words.work.stock.shop.reset}
                  </Button>
                </Line>
              )}
            </div>
          </Sheet>
          <Sheet label={t.delivery} className="max-w-none" empty={!shipping.length}>
            <div className="space-y-4 p-4">
              {address && <div className="text-ink-secondary">{address}</div>}
              <RadioGroup
                layout="cards"
                aria-label={t.delivery}
                value={delivery?.id}
                onValueChange={setMethod}
                options={shipping.map((s) => ({
                  value: s.id,
                  label: s.label,
                  description: [day(s.arrives), s.carrier].filter(Boolean).join(" · "),
                  meta: s.price ? format(s.price) : more.free,
                }))}
              />
            </div>
          </Sheet>
        </div>
        <div className="min-w-0 space-y-4">
          {!!coupons?.length && (
            <Sheet label={t.code}>
              <div className="p-4">
                <Offer offers={coupons} initialCode={initialCode} change={(o) => setCode(o?.code)} />
              </div>
            </Sheet>
          )}
          {payment && (
            <Sheet label={more.payment}>
              <div className="p-4">{payment}</div>
            </Sheet>
          )}
          <Sheet label={words.work.stock.shop.summary} detail={num(items.reduce((n, i) => n + i.quantity, 0))}>
            <div className="space-y-4 p-4 [&_button]:w-full">
              <Totals value={value} currency={currency} />
              <Submit
                act={`${t.pay} · ${format(value.total)}`}
                detail={delivery ? `${format(value.total)} · ${delivery.label} · ${day(delivery.arrives)}` : ""}
                disabled={
                  !!disabled || !delivery || !value.valid || items.some((i) => i.stock !== undefined && i.quantity > i.stock)
                }
                onConfirm={() =>
                  onOrder({
                    shipping: delivery.id,
                    code: coupon?.code,
                    expectedTotal: value.total,
                    lines: items.map(({ id, quantity }) => ({ id, quantity })),
                  })
                }
              />
            </div>
          </Sheet>
        </div>
      </div>
    </div>
  );
}
