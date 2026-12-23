import { useState, useEffect } from "react";
import { addDays, today } from "@/house/format";

import { CryptoPortfolio } from "@/house/money/crypto-portfolio";
export default function CryptoPortfolioSample() {
  const [tick, set] = useState(0);
  useEffect(() => {
    const id = setInterval(() => set((t) => t + 1), 10000);
    return () => clearInterval(id);
  }, []);
  const delta = [0, 12, -19, 8][tick % 4];
  return (
    <CryptoPortfolio
      className="mx-auto w-full max-w-lg"
      label="Digital assets"
      asOf={new Date().toISOString()}
      holdings={[
        { id: "a", label: "Solana", amount: 98432 + delta * 8 },
        { id: "b", label: "Avalanche", amount: 51745 },
        { id: "c", label: "Polkadot", amount: 30812 },
      ]}
      history={[153000, 152000, 161000, 157230, 169012, 168312, 163210, 174521, 172300, 180989 + delta * 8].map((amount, i) => ({
        amount,
        date: addDays(today(), i - 9),
      }))}
      prices={[
        { id: "a", label: "SOL", amount: 12304 + delta },
        { id: "b", label: "AVAX", amount: 2041 - delta },
        { id: "c", label: "DOT", amount: 429 + delta },
      ]}
    />
  );
}
