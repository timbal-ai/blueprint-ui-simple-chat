import { useState } from "react";

import { Button } from "@/stacks/ui/button";
import { RollingNumber } from "@/stacks/ui/rolling-number";

// The balance after each transaction. A new value counts from the last one, and the chip shows the change.
const BALANCES = [12_480.35, 13_764.95, 13_212.45];

export default function RollingNumberSample() {
  const [step, setStep] = useState(0);
  return (
    <div className="flex flex-col items-center gap-4">
      <RollingNumber value={BALANCES[step]} label="Available balance" />
      <Button variant="secondary" onClick={() => setStep((current) => (current + 1) % BALANCES.length)}>
        Post next transaction
      </Button>
    </div>
  );
}
