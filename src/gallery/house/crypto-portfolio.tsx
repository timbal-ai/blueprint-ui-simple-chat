import { useState, useEffect } from "react";
import { addDays, today } from "@/house/format";
import { CryptoPortfolio } from "@/house/money/crypto-portfolio";
const coins = ["SOL", "AVAX", "DOT", "ADA", "NEAR", "ATOM", "LTC"];
const names = ["Solana", "Avalanche", "Polkadot", "Cardano", "Near", "Cosmos", "Litecoin"];
export default function Sample() {
  const [tick, set] = useState(0);
  useEffect(() => {
    const id = setInterval(() => set((n) => n + 1), 8000);
    return () => clearInterval(id);
  }, []);
  const prices = coins.map((label, i) => {
    const base = [13291, 2390, 712, 75, 413, 879, 17251][i];
    const amount = base + Math.round(Math.sin(i + tick) * base * 0.005);
    const trend = Array.from({ length: 20 }, (_, j) =>
      Math.round(amount * (1 + Math.sin((19 - j) * 0.7 + i) * 0.018 + (19 - j) * Math.sin(i + 2) * 0.002)),
    );
    trend[19] = amount;
    return { id: label, label, amount, name: names[i], trend };
  });
  const holdings = prices.slice(0, 5).map((r, i) => ({ ...r, amount: r.amount * [342, 1040, 1987, 7412, 865][i] }));
  const sum = holdings.reduce((n, h) => n + h.amount, 0);
  const history = Array.from({ length: 366 }, (_, i) => ({
    date: addDays(today(), -i),
    amount: Math.round(
      sum *
        (1 - i * 0.001 - 0.022 * Math.sin(i * 0.32) + 0.016 * Math.sin(i * 1.32) - 0.02 * Math.sin(i * 0.65) - 0.035 * Math.min(1, i / 7)),
    ),
  })).reverse();
  const shortHistory = history.slice(-8).flatMap((point, i, list) => {
    const next = list[i + 1];
    if (!next) return [{ ...point, time: "00:00" }];
    return Array.from({ length: 8 }, (_, j) => ({
      date: point.date,
      time: `${String(j * 3).padStart(2, "0")}:00`,
      amount: Math.round(
        point.amount + ((next.amount - point.amount) * j) / 8 + sum * 0.007 * Math.sin((i * 8 + j) * 1.73) * Math.sin((Math.PI * j) / 8),
      ),
    }));
  });
  return (
    <CryptoPortfolio
      label="Studio reserves"
      holdings={holdings}
      prices={prices}
      history={history}
      shortHistory={shortHistory}
      initialWatch={coins.slice(0, 5)}
      asOf={new Date().toISOString()}
      cost={7481500}
    />
  );
}
