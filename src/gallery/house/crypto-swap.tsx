import { useState } from "react";
import { addDays, today } from "@/house/format";

import { CryptoSwap } from "@/house/money/crypto-swap";
export default function CryptoSwapSample() {
  const [balance, set] = useState(14225);
  const [recent, log] = useState([{ id: "0", label: "SOL → DOT", date: addDays(today(), -2), amount: 425 }]);
  return (
    <CryptoSwap
      className="mx-auto w-full max-w-3xl"
      label="SOL → DOT"
      source="SOL"
      target="DOT"
      balance={balance}
      quote={{ id: "q1", from: 100, to: 2868, fee: 3 }}
      history={[2721, 2792, 2712, 2783, 2675, 2614, 2692, 2751, 2720, 2808, 2868].map((amount, i) => ({
        date: addDays(today(), i - 10),
        amount,
      }))}
      recent={recent}
      onSwap={({ amount }) => {
        set(balance - amount);
        log([{ id: String(recent.length), label: "SOL → DOT", date: today(), amount }, ...recent]);
      }}
    />
  );
}
