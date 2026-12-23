import { useEffect, useState } from "react";

import { RouteMap } from "@/house/figures/route-map";
import { Button } from "@/stacks/ui/button";

import { HARTFORD, TRIPS } from "./route-map-data";

/** The sample alone simulates the acknowledgement; RouteMap never sends or invents a reply. */
export default function RouteMapSample() {
  const [focus, setFocus] = useState<string | null>("hartford");
  const [notified, setNotified] = useState<string | null>(null);
  const [answer, setAnswer] = useState(false);
  useEffect(() => {
    if (!notified) return;
    const show = window.setTimeout(() => setAnswer(true), 3100);
    const hide = window.setTimeout(() => setAnswer(false), 7100);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [notified]);
  const routes = TRIPS.map((route) => {
    if (route.id !== notified || !route.trip?.telemetry) return route;
    const telemetry = { ...route.trip.telemetry, notified: true, reply: answer ? "On it, stopping at the depot" : undefined };
    return { ...route, trip: { ...route.trip, speed: answer ? 61 : 62, telemetry } };
  });
  return (
    <RouteMap
      label="Simulated deliveries near Hartford"
      geography={HARTFORD}
      routes={routes}
      focus={focus}
      onPick={setFocus}
      driverAction={(id) => <Button variant="outline" size="sm" shape="rounded" onClick={() => setNotified(id)}>Inform</Button>}
    />
  );
}
