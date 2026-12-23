import type { ReactNode } from "react";
import { minorCurrency } from "@/house/format";
import { Trash } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";
import { QuantityStepper } from "@/stacks/ui/quantity-stepper";
import type { Commit, StockProps } from "./fields";
import { useCartChange } from "./use-cart-change";

export interface CartItemProps extends StockProps {
  image?: ReactNode; detail?: string; currency?: string; price: number; quantity: number;
  stock?: number; compact?: boolean; unavailable?: string;
  /** Zero removes the line. Accept the previous count to restore it. */
  onQuantity: Commit<number>;
}

export function CartItem({ label, image, detail, currency, price, quantity, stock, compact, unavailable, onQuantity, className }: CartItemProps) {
  const { value, busy, change } = useCartChange(quantity, onQuantity);
  const { product: t, common } = words.parts.commerce;
  const { format } = minorCurrency(currency);
  const blocked = unavailable || (stock === 0 && t.unavailable);
  const remove = () => void change(0, t.removed);
  if (!value && !busy) return null;
  return <article aria-label={label} aria-busy={busy} className={cn("flex min-w-0 items-start gap-3 py-3 text-body tabular-nums wrap-anywhere", className)}>
    {image && <div className={cn("shrink-0 overflow-hidden rounded-xl", compact ? "size-12" : "size-16", blocked && "opacity-50")}>{image}</div>}
    <div className="min-w-0 flex-1 space-y-2">
      <div className={cn("flex flex-wrap justify-between gap-1", blocked && "opacity-50")}>
        <div><h3 className="font-medium">{label}</h3>
          <p className="text-xs text-ink-secondary">{detail && `${detail} · `}{format(price)}</p></div>
        <span aria-live="polite" className={busy ? "text-ink-tertiary" : undefined}>{format(price * (value || quantity))}</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-1">
        {blocked ? <span className="text-destructive">{blocked}</span> :
          <QuantityStepper aria-label={label} size="sm" min={1} max={stock} value={value || quantity} disabled={busy}
            className="max-sm:h-12! max-sm:[&_button]:size-11!" onValueChange={n => void change(n, t.updated)} />}
        {compact ? <Button variant="ghost" size="sm" disabled={busy} onClick={remove}>{common.remove}</Button> :
          <IconButton variant="ghost" className="max-sm:size-11!" disabled={busy} aria-label={`${common.remove} · ${label}`} onClick={remove}><Trash /></IconButton>}
      </div>
    </div>
  </article>;
}
