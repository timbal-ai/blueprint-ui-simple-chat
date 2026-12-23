import { useState } from "react";
import { CurrencyConverter } from "@/house/money/currency-converter";

export default function ExchangeSample() {
  const [latest, setLatest] = useState(false);
  return <CurrencyConverter className="mx-auto w-full max-w-sm" label="Studio exchange rate"
    amount={125000} base="USD" quote="EUR" rate={latest ? 0.9187 : 0.9156}
    date={latest ? "2026-12-23" : "2026-12-22"} onRefresh={latest ? undefined : () => setLatest(true)} />;
}
