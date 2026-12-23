import { useEffect, useMemo, useState } from "react";

import { OperationsMap } from "@/house/figures/operations-map";
import { Button } from "@/stacks/ui/button";

import { BARCELONA, events, history, observation, zones } from "./operations-map-data";

/** Only the gallery supplies a simulated clock and driver response. */
export default function OperationsMapSample() {
  const [elapsed, setElapsed] = useState(0);
  const [notified, setNotified] = useState(false);
  const [reply, setReply] = useState(false);
  useEffect(() => {
    const timer = window.setInterval(() => setElapsed((seconds) => Math.min(seconds + 5, 900)), 5000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!notified) return;
    const show = window.setTimeout(() => setReply(true), 2800);
    const hide = window.setTimeout(() => setReply(false), 7600);
    return () => { window.clearTimeout(show); window.clearTimeout(hide); };
  }, [notified]);
  const snapshot = useMemo(() => observation(60 + elapsed / 60, notified, reply), [elapsed, notified, reply]);
  return (
    <OperationsMap title="Barcelona · Demo" geography={BARCELONA} snapshot={snapshot} history={history}
      zones={zones} events={events}
      driverAction={() => <Button variant="outline" size="sm" shape="rounded" onClick={() => setNotified(true)}>Inform</Button>} />
  );
}
