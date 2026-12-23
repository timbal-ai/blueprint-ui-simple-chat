import { useState } from "react";
import { addDays, dayMonth, today, minorCurrency } from "@/house/format";
import type { CryptoSwapProps, Market } from "@/house/money/crypto-swap";
import type { Due } from "@/house/money/ledger";

const prices: Record<string, number> = { SOL: 13271, DOT: 618, USD: 100 };
const opening: Record<string, number> = { SOL: 1975, DOT: 52730, USD: 4823100 };
const codes = Object.keys(opening);
const candles = (price: number) =>
  Array.from({ length: 90 }, (_, i) => {
    const priceAt = (day: number) =>
      price === 100
        ? 100
        : Math.round(price * (1 - (89 - day) * 0.0036 + 0.014 * Math.sin((89 - day) * 0.23) + 0.004 * Math.sin((89 - day) * 1.49)));
    const open = priceAt(i - 1),
      close = priceAt(i),
      spread = Math.max(1, Math.round(price * (0.002 + 0.001 * Math.sin(i * 0.73))));
    return {
      label: dayMonth(addDays(today(), i - 89)),
      open,
      close,
      high: Math.max(open, close) + spread,
      low: Math.min(open, close) - spread,
      volume: Math.round(18500 + 7539 * Math.sin(i * 1.87)),
    };
  });
const book = codes.flatMap((source) =>
  codes
    .filter((c) => c !== source)
    .map((target) => ({
      source,
      target,
      price: prices[source],
      targetPrice: prices[target],
      candles: candles(prices[source]),
      quote: { id: `${source}-${target}`, from: prices[target], to: prices[source], fee: source === "USD" ? 28 : 1, slippageBps: 60 },
    })),
);
export function useMarket(treasury = false) {
  const [balances, set] = useState(opening);
  const [recent, record] = useState<CryptoSwapProps["recent"]>([
    {
      id: "a",
      date: addDays(today(), -1),
      amount: 175390,
      currency: "USD",
      label: treasury ? "Print royalties" : "SOL → USD",
      detail: treasury ? "Operating • 3671" : "Desk order 896",
    },
    { id: "b", date: addDays(today(), -3), amount: -32640, currency: "USD", label: "USD → DOT", detail: "Desk order 881" },
    {
      id: "c",
      date: addDays(today(), -4),
      amount: -812900,
      currency: "USD",
      label: treasury ? "Quarterly tax" : "USD → SOL",
      detail: treasury ? "Reserve • 9183" : "Desk order 853",
      failed: !treasury,
    },
  ]);
  const markets: Market[] = book.map((m) => ({ ...m, balance: balances[m.source], targetBalance: balances[m.target] }));
  const onSwap: CryptoSwapProps["onSwap"] = ({ quoteId, amount, received }) => {
    const pair = markets.find((m) => m.quote.id === quoteId || `${m.quote.id}-direct` === quoteId);
    if (!pair || pair.balance < amount) throw Error();
    const { source, target } = pair;
    set({ ...balances, [source]: balances[source] - amount, [target]: balances[target] + received });
    record([
      {
        id: `tx-${recent.length}`,
        date: today(),
        amount: received,
        currency: target,
        label: `${source} → ${target}`,
        detail: minorCurrency(source).format(amount, true),
      },
      ...recent,
    ]);
  };
  const onQuote: CryptoSwapProps["onQuote"] = async ({ quote }) => {
    await new Promise((resolve) => setTimeout(resolve, 280));
    return [quote, { ...quote, id: `${quote.id}-direct`, fee: quote.fee + 2, to: Math.round(quote.to * 1.004) }];
  };
  const swap: CryptoSwapProps = {
    ...markets[0],
    markets: markets.slice(1),
    history: [],
    network: "Atlas",
    initialAmount: 240,
    label: "Market price · USD",
    currency: "USD",
    recent,
    onSwap,
    onQuote,
  };
  const holdings = [
    ...codes.map((label) => ({ id: label, label, amount: Math.round((prices[label] * balances[label]) / 100) })),
    { id: "bond", label: "Treasury notes", amount: 1648900 },
    { id: "cash", label: "Reserve", amount: 2817100 },
  ];
  const flows: Due[] = recent
    .filter((r) => !r.failed)
    .map((r) => ({ ...r, amount: Math.round((r.amount * prices[r.currency ?? "USD"]) / 100) }));
  return { swap, holdings, flows };
}
