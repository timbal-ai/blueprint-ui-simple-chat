import { minorCurrency, moneyShort } from "@/house/format";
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
