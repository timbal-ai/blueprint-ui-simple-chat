import { BlockHeader } from "@/house/layout/block-header";
import { Shop, Refresh } from "@/house/icons";
import { GlyphButton } from "@/house/controls/glyph-button";
import { useState } from "react";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { ProductCard, type ProductCardProps } from "./product-card";
import { CartItem } from "./cart-item";
import { Sheet, type Commit, type StockProps } from "./fields";
import { bill, type Coupon } from "./commerce";

export function Totals({ value, currency }: { value: ReturnType<typeof bill>; currency?: string }) {
  const { shop, common, checkout } = words.work.stock;
  const { format } = minorCurrency(currency);
  return (
    <dl aria-live="polite" className="space-y-2 text-ink-secondary tabular-nums">
      <div className="flex justify-between">
        <dt>{shop.subtotal}</dt>
        <dd>{format(value.subtotal)}</dd>
      </div>
      {value.coupon && (
        <div className="flex justify-between">
          <dt>
            {checkout.savings} · {value.coupon.code}
          </dt>
          <dd>{format(-value.savings)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt>{checkout.delivery}</dt>
        <dd>{value.shipping ? format(value.shipping) : words.parts.commerce.checkout.free}</dd>
      </div>
      {!!value.basisPoints && (
        <div className="flex justify-between">
          <dt>
            {shop.tax} · {num(value.basisPoints / 100, 2)}%
          </dt>
          <dd>{format(value.tax)}</dd>
        </div>
      )}
      <div className="flex items-center justify-between border-t border-hairline pt-3 font-medium text-ink">
        <dt>{common.total}</dt>
        <dd className="text-2xl">{format(value.total)}</dd>
      </div>
    </dl>
  );
}

export function Offer({
  offers,
  change,
  initialCode,
}: {
  offers: readonly Coupon[];
  initialCode?: string;
  change: (coupon?: Coupon) => void;
}) {
  const [draft, set] = useState(initialCode ?? "");
  const [error, fail] = useState(false);
  const { shop, checkout } = words.work.stock;
  return (
    <form
      className="flex items-start gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const code = offers.find((o) => o.code.toLowerCase() === draft.trim().toLowerCase());
        fail(!code);
        change(code);
      }}
    >
      <div className="min-w-0 flex-1">
        <Input
          aria-label={checkout.code}
          placeholder={`${checkout.code} · ${offers[0]?.code}`}
          value={draft}
          onValueChange={(v) => {
            set(v);
            fail(false);
            change();
          }}
          error={error ? checkout.invalid : undefined}
        />
      </div>
      <Button type="submit" variant="outline" disabled={!draft.trim()}>
        {shop.apply}
      </Button>
    </form>
  );
}

export type Listing = Omit<ProductCardProps, "href" | "onSave" | "onQuantity" | "currency"> & {
  id: string;
  category: string;
  quantity: number;
};
export interface CatalogFilters { query: string; category: string }
export interface ProductCatalogProps extends StockProps {
  /** Open a product from its name without changing the cart. */
  rowHref?: (row: Listing) => string;
  /** Let the page header name the catalog. */
  page?: boolean;
  /** Restore the search and category from the URL. */
  filters?: CatalogFilters;
  /** Keep the next search and category in the URL. */
  onFiltersChange?: (next: CatalogFilters) => void;
  description: string;
  products: readonly Listing[];
  currency?: string;
  shipping: number;
  freeFrom: number;
  basisPoints?: number;
  offers?: readonly Coupon[];
  onChange: Commit<{ id: string; quantity?: number; saved?: boolean }>;
  onCheckout: Commit<{ lines: { id: string; quantity: number }[]; coupon?: Coupon; total: number }>;
}
export function ProductCatalog({
  label,
  description,
  page,
  rowHref,
  filters,
  onFiltersChange,
  products,
  currency,
  shipping,
  freeFrom,
  basisPoints,
  offers,
  onChange,
  onCheckout,
}: ProductCatalogProps) {
  const { shop, common } = words.work.stock;
  const [own, setOwn] = useState({ query: "", category: "" });
  const { query, category } = filters ?? own;
  const narrow = onFiltersChange ?? setOwn;
  const [selected, apply] = useState<Coupon>();
  const coupon = offers?.find((o) => o.code === selected?.code);
  const [busy, setBusy] = useState(false);
  const visible = products.filter(
    (p) =>
      (!category || p.category === category) &&
      [p.label, p.detail, p.category].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  const basket = products.filter((p) => p.quantity > 0);
  const subtotal = basket.reduce((n, p) => n + p.quantity * p.price, 0);
  const total = bill(basket, subtotal >= freeFrom ? 0 : shipping, coupon, basisPoints);
  const update = (id: string) => (quantity: number) => onChange({ id, quantity });
  async function checkout() {
    setBusy(true);
    try {
      await onCheckout({ lines: basket.map(({ id, quantity }) => ({ id, quantity })), coupon, total: total.total });
    } catch {
      toast.error(words.confirm.failed);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="@container text-body">
      <div className="grid items-start gap-4 @4xl:grid-cols-3">
        <div className="min-w-0 space-y-4 @4xl:col-span-2">
          {!page && <BlockHeader mark={<Shop />} title={label} line={description} />}
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-full max-w-xs">
              <Input aria-label={shop.search} placeholder={shop.search} value={query} onValueChange={(query) => narrow({ query, category })} />
            </div>
            <div className="w-38">
              <Select
                aria-label={shop.category}
                value={category}
                onValueChange={(category) => narrow({ query, category })}
                options={[
                  { value: "", label: shop.category },
                  ...Array.from(new Set(products.map((p) => p.category)), (value) => ({ value, label: value })),
                ]}
              />
            </div>
            <span className="ml-auto text-xs text-ink-secondary">
              {shop.products} · {num(visible.length)} {words.work.stock.tools.of} {num(products.length)}
            </span>
            {(query || category) && (
              <GlyphButton label={common.reset} variant="ghost" onClick={() => {
                narrow({ query: "", category: "" });
              }}><Refresh /></GlyphButton>
            )}
          </div>
          <div className="grid gap-3 @md:grid-cols-2 @3xl:grid-cols-3">
            {visible.map((p) => (
              <ProductCard
                {...p}
                href={rowHref?.(p)}
                key={`${p.id}:${p.quantity}`}
                className="max-w-none"
                currency={currency}
                onSave={(saved) => onChange({ id: p.id, saved })}
                onQuantity={update(p.id)}
              />
            ))}
          </div>
          {!visible.length && <p className="text-ink-secondary">{common.empty}</p>}
        </div>
        <Sheet
          label={shop.cart}
          className="max-w-none"
          empty={!basket.length}
          detail={num(basket.reduce((n, p) => n + p.quantity, 0))}
        >
          <div className="px-4">
            {basket.map((p) => (
              <CartItem {...p} key={`${p.id}:${p.quantity}`} currency={currency} onQuantity={update(p.id)} />
            ))}
          </div>
          {!!offers?.length && (
            <div className="p-4">
              <Offer offers={offers} initialCode={coupon?.code} change={apply} />
            </div>
          )}
          <div className="space-y-4 p-4">
            <Totals value={total} currency={currency} />
            <Button
              className="w-full"
              loading={busy}
              disabled={!total.valid || basket.some((p) => p.quantity > p.stock)}
              onClick={() => void checkout()}
            >
              {shop.checkout}
            </Button>
            <p className="text-center text-xs text-ink-secondary">
              {shop.free} {minorCurrency(currency).format(freeFrom)}
            </p>
          </div>
        </Sheet>
      </div>
    </div>
  );
}
