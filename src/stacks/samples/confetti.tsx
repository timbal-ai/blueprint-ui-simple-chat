import { useState } from "react";

import { Button } from "@/stacks/ui/button";
import { Confetti } from "@/stacks/ui/confetti";

/* `fire` is a counter: each new value above 0 bursts once, from the element it wraps. */
export default function ConfettiSample() {
  const [fire, setFire] = useState(0);
  return (
    <Confetti fire={fire}>
      <Button variant="primary" onClick={() => setFire((count) => count + 1)}>
        Mark invoice as paid
      </Button>
    </Confetti>
  );
}
