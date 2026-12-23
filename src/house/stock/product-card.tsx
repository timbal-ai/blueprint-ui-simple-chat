import { RecordLink } from "@/lib/record-link";
import type { ReactNode } from "react";
import { minorCurrency, num, pct } from "@/house/format";
import { Heart, Plus, Star } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { GlyphButton } from "@/house/controls/glyph-button";

import { QuantityStepper } from "@/stacks/ui/quantity-stepper";
import type { Commit, StockProps } from "./fields";
import { useCartChange } from "./use-cart-change";

export interface ProductCardProps extends StockProps {
  /** The product page, linked from the name alone. */
  href?: string;
  image: ReactNode;
  detail?: string;
  price: number;
  previous?: number;
  currency?: string;
  rating: number;
  reviews: number;
  stock: number;
  quantity?: number;
  saved?: boolean;
  onQuantity: Commit<number>;
  onSave: Commit<boolean>;
}

export function ProductCard({
  label,
  href,
  image,
  detail,
  price,
  previous,
  currency,
  rating,
  reviews,
  stock,
  quantity = 0,
  saved = false,
  onQuantity,
  onSave,
  className,
}: ProductCardProps) {
  const { product: t, common } = words.parts.commerce;
  const cart = useCartChange(quantity, onQuantity);
  const favorite = useCartChange(saved, onSave);
  const { format } = minorCurrency(currency);
  const sale = previous && previous > price ? previous : null;
  return (
    <article
      aria-label={label}
      className={cn(
        "mx-auto w-full max-w-xs rounded-(--r-card) bg-card p-2 text-body shadow-(--shadow-surface) wrap-anywhere",
        className,
      )}
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-surface-sunken">
        {image}
        {sale && (
          <span className="absolute top-3 left-3 rounded-full bg-card px-2 py-1 text-xs">−{pct(1 - price / sale)}</span>
        )}
        <div className="absolute top-2 right-2">
          <GlyphButton
            variant="ghost"
            className="size-11! bg-card!"
            label={t.save}
            aria-pressed={favorite.value}
            disabled={favorite.busy}
            onClick={() => void favorite.change(!favorite.value, common.saved)}
          >
            <Heart className={favorite.value ? "fill-current text-brand" : undefined} />
          </GlyphButton>
        </div>
        <div className="absolute right-3 bottom-3 rounded-full bg-card">
          {!stock ? (
            <p className="px-3 py-2">{t.unavailable}</p>
          ) : cart.value ? (
            <QuantityStepper
              aria-label={label}
              value={cart.value}
              min={1}
              max={stock}
              disabled={cart.busy}
              onRemove={() => void cart.change(0, t.removed)}
              onValueChange={(n) => void cart.change(n, t.updated)}
            />
          ) : (
            <Button
              variant="outline"
              leadingIcon={<Plus />}
              className="max-sm:min-h-11"
              disabled={cart.busy}
              onClick={() => void cart.change(1, t.updated)}
            >
              {t.add}
            </Button>
          )}
        </div>
      </div>
      <div className="space-y-1 p-2 pt-3">
        <h3 className="text-sm font-medium text-ink">{href ? <RecordLink className="hover:underline" to={href}>{label}</RecordLink> : label}</h3>
        {detail && <p className="text-xs text-ink-secondary">{detail}</p>}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span>
            <span className="text-heading font-medium tabular-nums">{format(price)}</span>{" "}
            {sale && <s className="text-xs text-ink-secondary">{format(sale)}</s>}
          </span>
          <span className="flex items-center gap-1 text-xs">
            <Star aria-hidden className="size-3.5 fill-current" />
            <span className="sr-only">{t.rating}</span>
            {num(rating, 1)} <span className="text-ink-secondary">({num(reviews)})</span>
          </span>
        </div>
      </div>
    </article>
  );
}
