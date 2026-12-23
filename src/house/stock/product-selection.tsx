import { useState, type ReactNode } from "react";
import { ColorSwatch } from "@/house/controls/color-swatch";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { matrix, type Variant } from "./commerce";
import { Fact, Line, Sheet, type StockProps } from "./fields";

type UndoAdd = () => void | Promise<void>;
export interface ProductSelectionProps extends StockProps {
  variants: readonly (Variant & { stock: number })[];
  currency?: string;
  reviews: { count: number; average: number };
  media?: ReactNode | ((color: string) => ReactNode);
  swatches?: Readonly<Record<string, string>>;
  segments?: boolean;
  reviewsSlot?: ReactNode;
  toolbar?: ReactNode;
  related?: ReactNode;
  description?: string;
  /** Adds one unit and returns the reversal for this particular addition. */
  onAdd: (sku: string) => UndoAdd | Promise<UndoAdd>;
}

export function ProductSelection({
  variants,
  currency,
  reviews,
  onAdd,
  media,
  swatches,
  segments,
  reviewsSlot,
  toolbar,
  related,
  description,
  ...props
}: ProductSelectionProps) {
  const { product: t, common: c } = words.work.stock;
  const { format } = minorCurrency(currency);
  const { colors, sizes } = matrix(variants);
  const first = variants.find((v) => v.stock > 0) ?? variants[0];
  const [selectedColor, setColor] = useState(first?.color);
  const [selectedSize, setSize] = useState(first?.size);
  const color = colors.includes(selectedColor) ? selectedColor : first?.color;
  const available = variants.filter((v) => v.color === color);
  const size = available.some((v) => v.size === selectedSize)
    ? selectedSize
    : (available.find((v) => v.stock > 0) ?? available[0])?.size;
  const colorOptions = colors.map((value) => ({ value, label: value, background: swatches?.[value] }));
  const sizeOptions = sizes.map((value) => ({ value, label: value, disabled: !available.some((v) => v.size === value) }));
  const [busy, setBusy] = useState(false);
  const chosen = variants.find((v) => v.color === color && v.size === size);

  async function add() {
    if (!chosen || chosen.stock <= 0 || busy) return;
    setBusy(true);
    try {
      const undo = await onAdd(chosen.id);
      toast.success(`${t.added} · ${color} ${size}`, {
        action: {
          label: c.undo,
          onClick: async () => {
            try {
              await undo();
            } catch {
              toast.error(words.confirm.failed);
            }
          },
        },
      });
    } catch {
      toast.error(words.confirm.failed);
    } finally {
      setBusy(false);
    }
  }

  const picker = (
    <Sheet
      block
      label={props.label}
      subtitle={description}
      mark={props.mark}
      className={media || reviewsSlot ? "max-w-none" : props.className}
      empty={!variants.length}
      detail={<span className="text-2xl font-medium tabular-nums">{chosen ? format(chosen.price) : "—"}</span>}
    >
      <Line>
        <Fact name={t.reviews}>
          {reviews.count ? `${num(reviews.average, 1)} / 5 · ${num(reviews.count)}` : t.noReviews}
        </Fact>
        <span aria-live="polite" className={chosen?.stock ? "text-ink-secondary" : "text-destructive"}>
          {!chosen ? t.none : chosen.stock > 0 ? `${c.stock}: ${num(chosen.stock)}` : c.sold}
        </span>
      </Line>
      <div className="grid gap-5 p-4">
        {swatches ? (
          <ColorSwatch label={c.color} options={colorOptions} value={color} onChange={setColor} />
        ) : segments ? (
          <div className="min-w-0">
            <p className="mb-1">{c.color}</p>
            <SegmentedControl
              aria-label={c.color}
              options={colorOptions}
              value={color}
              onValueChange={setColor}
              layout="stretch"
              className="max-sm:h-13"
            />
          </div>
        ) : (
          <Select label={c.color} value={color} onValueChange={setColor} options={colorOptions} />
        )}
        {segments ? (
          <div className="min-w-0">
            <p className="mb-1">{c.size}</p>
            <SegmentedControl
              aria-label={c.size}
              value={size}
              onValueChange={setSize}
              options={sizeOptions}
              layout="stretch"
              className="max-sm:h-13"
            />
          </div>
        ) : (
          <Select label={c.size} value={size} onValueChange={setSize} options={sizeOptions} />
        )}
        <Button className="col-span-full" loading={busy} disabled={!chosen || chosen.stock <= 0} onClick={() => void add()}>
          {t.add} · {chosen && format(chosen.price)}
        </Button>
      </div>
    </Sheet>
  );
  if ((!media && !reviewsSlot && !related && !toolbar) || !variants.length) return picker;
  return (
    <div className={cn("@container mx-auto w-full min-w-0 max-w-4xl space-y-4", props.className)}>
      {toolbar}
      <div className={cn("grid items-start gap-4", media && "@2xl:grid-cols-2")}>
        {media && <div className="min-w-0">{typeof media === "function" ? media(color) : media}</div>}
        {picker}
      </div>
      {reviewsSlot}
      {related && (
        <section>
          <h3 className="mb-3 text-heading font-medium">{words.work.stock.shop.related}</h3>
          <div className="grid gap-4 @xl:grid-cols-3">{related}</div>
        </section>
      )}
    </div>
  );
}
