import { useState } from "react";
import { ProductCard } from "@/house/stock/product-card";
import { CartItem } from "@/house/stock/cart-item";
import { Button } from "@/stacks/ui/button";
import { ProductSelection } from "@/house/stock/product-selection";
import ReviewSample from "./review-summary";

const palette: Record<string, string> = { Ocean: "var(--chart-5)", Stone: "var(--sys-gray-2)", Sky: "var(--chart-3)" };
const initial = Object.keys(palette).flatMap((color, i) =>
  ["S", "M", "L"].map((size, j) => ({
    id: `${color}-${size}`,
    color,
    size,
    price: 6400 + i * 500,
    stock: [3, 6, 0, 2, 4, 1, 3, 1, 0][i * 3 + j],
  })),
);

export function Tote({ color, detail = false, angle = 0 }: { color: string; detail?: boolean; angle?: number }) {
  return (
    <svg
      viewBox={angle === 2 ? "105 0 190 152" : angle === 3 ? "80 150 240 192" : detail ? "100 71 170 136" : "0 0 400 320"}
      className="size-full rounded-(--r-card) bg-surface-sunken"
      role="img"
      aria-label={`${color} · ${detail ? "Seam detail" : "Canvas tote"}`}
      style={{ color: palette[color] }}
    >
      <ellipse cx="204" cy="284" rx="98" ry="6" fill="var(--ink)" opacity=".08" />
      <g fill="none" stroke="currentColor" strokeWidth="13">
        <path d="M151 142 V81 C151 20 246 20 246 81 L248 142" opacity=".7" />
        <path d="M159 129 V84 C159 24 241 24 241 84 V129" />
      </g>
      <path d="M88 111 Q200 117 312 111 L294 267 L272 283 H128 L106 267 Z" fill="currentColor" />
      <path d="M88 111 L106 267 L128 283 Z M312 111 L294 267 L272 283 Z" fill="var(--ink-strong)" opacity=".21" />
      <path d="M104 260 H294 L272 283 H128 Z" fill="var(--ink-strong)" opacity=".14" />
      <g stroke="var(--card)" fill="none" opacity=".65" strokeDasharray="2 2">
        <path d="M91 123 Q200 129 309 123 M104 260 H294" />
        <path d="M153 110 V142 H165 V110 M235 110 V142 H247 V110 M153 113 L165 142 M235 113 L247 142" />
      </g>
      <rect x="184" y="174" width="32" height="20" rx="1" fill="var(--surface-sunken)" />
      <path d="M192 188 L198 179 L203 188 M202 188 L206 182 L209 188" fill="none" stroke="var(--ink)" strokeWidth="2" />
    </svg>
  );
}

export default function ProductSample() {
  const [view, show] = useState(0);
  const [open, toggle] = useState(false);
  const [extra, set] = useState([0, 0, 0]);
  const [favorites, save] = useState([false, false, false]);
  const [variants, setVariants] = useState(initial);
  function change(id: string, units: number) {
    setVariants((list) => list.map((v) => (v.id === id ? { ...v, stock: v.stock + units } : v)));
  }
  const bag = variants.map((v, i) => ({ ...v, quantity: initial[i].stock - v.stock })).filter((v) => v.quantity);
  const related = Object.keys(palette).map((color, i) => ({
    label: `${color} zip pouch`,
    price: 2200 + i * 300,
    image: <Tote color={color} detail />,
    quantity: extra[i],
    stock: 5,
    onQuantity: (n: number) => set((prev) => prev.map((x, j) => (i === j ? n : x))),
  }));
  const count = bag.reduce((a, v) => a + v.quantity, 0) + extra.reduce((a, n) => a + n, 0);
  return (
    <ProductSelection
      label="Canvas market tote"
      description="Hand finished · Cotton lining"
      className="max-w-none"
      reviews={{ average: 31 / 7, count: 7 }}
      segments
      swatches={palette}
      toolbar={
        <div>
          <div className="flex items-center justify-between text-body">
            <span>Atelier / Carry / Canvas</span>
            <Button variant="outline" aria-expanded={open} onClick={() => toggle(!open)}>
              Basket · {count}
            </Button>
          </div>
          {open && (
            <div className="divide-y divide-hairline">
              {!count && <p>Your basket is empty</p>}
              {bag.map((v) => (
                <CartItem
                  key={`${v.id}:${v.quantity}`}
                  label={v.id}
                  image={<Tote color={v.color} />}
                  price={v.price}
                  stock={v.quantity + v.stock}
                  quantity={v.quantity}
                  onQuantity={(n) => change(v.id, v.quantity - n)}
                />
              ))}
              {related.map((p) => (p.quantity ? <CartItem key={`${p.label}:${p.quantity}`} {...p} /> : null))}
            </div>
          )}
        </div>
      }
      media={(color) => (
        <div className="space-y-2">
          <div className="mx-auto max-w-110">
            <Tote color={color} detail={view === 1} angle={view} />
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {["Full", "Seam", "Strap", "Base"].map((label, i) => (
              <Button
                key={label}
                variant="ghost"
                className="h-auto! w-full! rounded-xl! border border-hairline p-1! aria-pressed:border-brand aria-pressed:ring-1 aria-pressed:ring-brand"
                aria-pressed={view === i}
                onClick={() => show(i)}
              >
                <span className="block aspect-5/4 w-full overflow-hidden rounded-lg [&_svg]:size-full!">
                  <Tote color={color} detail={i === 1} angle={i} />
                </span>
                <span className="sr-only">{label}</span>
              </Button>
            ))}
          </div>
        </div>
      )}
      reviewsSlot={<ReviewSample pageSize={2} />}
      related={related.map((p, i) => (
        <ProductCard
          key={`${p.label}:${p.quantity}`}
          {...p}
          saved={favorites[i]}
          rating={4.6 + i / 10}
          reviews={37 + i}
          onSave={(v) => save((prev) => prev.map((x, j) => (j === i ? v : x)))}
        />
      ))}
      variants={variants}
      onAdd={(id) => {
        change(id, -1);
        return () =>
          setVariants((prev) =>
            prev.map((v, i) => (v.id === id ? { ...v, stock: Math.min(initial[i].stock, v.stock + 1) } : v)),
          );
      }}
    />
  );
}
