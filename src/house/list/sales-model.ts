import { minorCurrency, moneyShort } from "@/house/format";
import type { Tone } from "@/house/state/define";
export interface SalesDeal {
  id: string;
  name: string;
  company: string;
  owner: string;
  amount: number;
  close?: string;
  stage: string;
  label?: string;
  comments?: number;
  progress?: [number, number];
  priority?: "urgent" | "high" | "medium" | "low";
  /** What puts it in doubt, in the product's words: "13 days without contact". */
  signal?: { label: string; tone: Tone };
}
export function closingRows(deals: readonly SalesDeal[], month: string) {
  return deals
    .filter((d) => d.close && d.close.startsWith(month))
    .sort((a, b) => a.close!.localeCompare(b.close!) || a.id.localeCompare(b.id));
}
export function dealTotal(deals: readonly SalesDeal[], currency?: string) {
  const { unit } = minorCurrency(currency);
  const total = deals.reduce((n, d) => n + d.amount, 0);
  return currency ? minorCurrency(currency).format(total) : moneyShort(total / unit);
}
