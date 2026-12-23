import { useState } from "react";

import { DottedMap, LiveMark } from "@/house/figures/dotted-map";
import { num } from "@/house/format";
import { Panel } from "@/house/layout/panel";
import { cn } from "@/lib/utils";

import { SAMPLE_LAND, VANS } from "./dotted-map-data";

/**
 * Where the vans are, on a made-up land: the whole outline, the moving vans
 * in the success mark, the parked one grey, and the caption for the chosen
 * van under the map, its point ringed. Van 3 is on the ferry, at sea: the
 * count says six, the map draws five. Pick a van to move the caption.
 */
export default function DottedMapSample() {
  const [chosen, setChosen] = useState("v7");
  const van = VANS.find((item) => item.id === chosen) ?? VANS[0]!;
  const moving = VANS.filter((item) => item.live).length;
  const label = `${num(moving)} vans moving, ${num(VANS.length)} on the road`;

  return (
    <Panel
      title="Vans on the road"
      aside={
        <span className="flex items-center gap-1.5 text-sm text-ink-secondary tabular-nums">
          {num(moving)} moving
          <LiveMark />
        </span>
      }
      className="mx-auto w-full max-w-3xl"
    >
      <div className="grid gap-6 px-4 pb-4 @2xl/page:grid-cols-[1fr_auto] @2xl/page:items-start">
        <ul className="flex flex-col">
          {VANS.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={item.id === chosen}
                onClick={() => setChosen(item.id)}
                className={cn("flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-fill", item.id === chosen && "bg-fill-selected")}
              >
                <LiveMark live={item.live} />
                <span className="min-w-0 flex-1 truncate text-ink">{item.name}</span>
                <span className="truncate text-xs text-ink-tertiary">{item.where}</span>
              </button>
            </li>
          ))}
        </ul>
        <DottedMap
          outline={SAMPLE_LAND}
          points={VANS.map((item) => ({ id: item.id, lng: item.lng, lat: item.lat, live: item.live }))}
          callout={{ pointId: van.id, title: van.where, detail: `${van.name} · ${van.since}` }}
          label={label}
          className="w-56 justify-self-end"
        />
      </div>
    </Panel>
  );
}
