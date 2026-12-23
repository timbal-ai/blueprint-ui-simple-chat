import { useState } from "react";
import { Countdown } from "@/house/overlay/countdown";
import { Button } from "@/stacks/ui/button";

export default function CountdownSample() {
  const [until, setUntil] = useState(() => new Date(Date.now() + 130900000).toISOString());
  return <div className="grid justify-items-center gap-4">
    <Countdown label="Next dispatch" until={until} done="Loading closed" />
    <Button variant="secondary" onClick={() => setUntil(new Date(Date.now() + 5000).toISOString())}>Preview final seconds</Button>
  </div>;
}
