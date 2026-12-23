import { useState } from "react";
import { Carousel } from "@/house/record/carousel";
import { ProductSelection } from "@/house/stock/product-selection";
import ReviewSample from "./review-summary";

const palette: Record<string, string> = { Ocean: "var(--chart-5)", Stone: "var(--sys-gray-2)", Sky: "var(--chart-3)" };
const initial = Object.keys(palette).flatMap((color, i) => ["S", "M", "L"].map((size, j) => ({
  id: `${color}-${size}`, color, size, price: 6400 + i * 500, stock: [3, 6, 0, 2, 4, 1, 3, 1, 0][i * 3 + j],
})));

export function Tote({ color, detail = false }: { color: string; detail?: boolean }) {
  return <svg viewBox={detail ? "100 71 170 136" : "0 0 400 320"} className="size-full rounded-(--r-card) bg-surface-sunken"
    role="img" aria-label={`${color} · ${detail ? "Seam detail" : "Canvas tote"}`} style={{ color: palette[color] }}>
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
  </svg>;
}

export default function ProductSample() {
  const [variants, setVariants] = useState(initial);
  function change(id: string, units: number) {
    setVariants(list => list.map(v => v.id === id ? { ...v, stock: v.stock + units } : v));
  }
  return <ProductSelection label="Canvas market tote" reviews={{ average: 31 / 7, count: 7 }} segments swatches={palette}
    media={color => <Carousel label="Product views" slides={[
      { id: "front", content: <Tote color={color} /> }, { id: "detail", content: <Tote color={color} detail /> },
    ]} />} reviewsSlot={<ReviewSample pageSize={2} />}
    variants={variants} onAdd={id => { change(id, -1); return () => change(id, 1); }} />;
}
