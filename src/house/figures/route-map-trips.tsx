import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";

import { minutes, num } from "@/house/format";
import { Bell, ChevronDown, Search } from "@/house/icons";
import { words } from "@/house/locale";
import { DURATION_QUICK, EASE_SMOOTH_OUT } from "@/lib/motion";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";
import { Input } from "@/stacks/ui/input";

import type { RouteMapProps } from "./route-map";
import { TripDetail } from "./route-map-detail";
import { position, type MapTrack, type RouteMapTrip } from "./route-map-model";

const t = words.routeMap;
type Menu = "trips" | "search" | "alerts";

function alertFor(trip?: RouteMapTrip) {
  const data = trip?.telemetry;
  if (data?.reply) return data.reply;
  if (data && data.pressurePsi < data.targetPsi) return `${data.tyre} · ${num(data.pressurePsi)} psi`;
  return trip?.delayed ? t.delayed : "";
}

interface TripOverlayProps {
  items: MapTrack[];
  selected: string | null;
  pick: (id: string) => void;
  driverAction?: RouteMapProps["driverAction"];
}

/** In the operations overview several vehicles can be visible, but only one has an ETA bubble. */
export function TripMarker({ item, trip, choose, overview, showDestination = true }: {
  item: MapTrack; trip: RouteMapTrip; choose: (id: string) => void; overview?: boolean; showDestination?: boolean;
}) {
  return (
    <>
      <IconButton aria-label={`${item.label} · ${trip.driver}`} data-hue={item.hue} className="route-vehicle"
        data-ops-lng={overview ? item.split?.at[0] : undefined} data-ops-lat={overview ? item.split?.at[1] : undefined}
        data-angle={item.split?.angle} onClick={() => choose(item.id)}>
        <span aria-hidden className="route-overhead" />
      </IconButton>
      {showDestination && (
        <Button variant="ghost" shape="rounded" className="route-callout glass-panel" onClick={() => choose(item.id)}>
          <span className="block w-full text-left font-normal">
            <span className="block truncate px-3 pt-2.5 text-sm text-ink">{trip.destination}</span>
            <span className="block px-3 pb-2 text-xs text-ink-secondary">{t.left(minutes(trip.remainingMinutes))}</span>
            <span className="flex justify-between gap-1 border-t border-hairline px-3 py-2 text-xs tabular-nums">
              <span>{trip.arrival}</span>
              <span className={trip.delayed ? "text-destructive" : "text-(--status-green-ink)"}>{trip.delayed ? t.delayed : t.onTime}</span>
            </span>
          </span>
        </Button>
      )}
    </>
  );
}

/** The compact trip list doubles as the keyboard legend, including untracked locations. */
export function TripOverlay({ items, selected, pick, driverAction }: TripOverlayProps) {
  const [menu, setMenu] = useState<Menu | null>(null);
  const [closed, setClosed] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const toolbar = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const item = items.find((entry) => entry.id === selected);
  const trip = item?.trip;
  if (closed && selected !== closed) setClosed(null);
  const open = Boolean(trip && selected !== closed);
  const expanded = open || Boolean(menu);
  const visible = items.filter((entry) => {
    const { label, from, to, trip } = entry;
    if (menu === "alerts") return alertFor(trip);
    if (menu !== "search") return true;
    return [label, from, to, trip?.reference, trip?.destination, trip?.driver].join(" ").toLowerCase().includes(query.trim().toLowerCase());
  });
  function toggle(next: Menu) {
    setQuery("");
    setMenu(menu === next ? null : next);
  }
  function resetFocus() {
    toolbar.current?.querySelector("button")?.focus({ preventScroll: true });
  }
  function choose(id: string) {
    setMenu(null);
    setClosed(null);
    resetFocus();
    if (id !== selected) pick(id);
  }
  function close() {
    setClosed(selected);
    resetFocus();
  }
  const transition = { duration: reduced ? 0 : 0.36, ease: EASE_SMOOTH_OUT };
  return (
    <div
      className="route-trips"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || (!menu && !open)) return;
        event.stopPropagation();
        if (menu) {
          setMenu(null);
          resetFocus();
        } else close();
      }}
    >
      {item && trip && <TripMarker item={item} trip={trip} choose={choose} />}
      <motion.div
        ref={toolbar}
        layout={reduced ? false : "position"}
        transition={transition}
        className="route-toolbar glass-panel"
        data-expanded={expanded}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setMenu(null); }}
      >
        <div className="flex shrink-0 items-center divide-x divide-hairline">
          <Button variant="ghost" shape="rounded" aria-expanded={menu === "trips"} className="route-picker" onClick={() => toggle("trips")}>
            <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-(--route-live)" />
            <span className="truncate">{t.live}</span>
            <ChevronDown className="ms-auto size-4 shrink-0" />
          </Button>
          <IconButton aria-label={t.search} aria-expanded={menu === "search"} shape="square" onClick={() => toggle("search")}><Search /></IconButton>
          <IconButton aria-label={t.alerts} aria-expanded={menu === "alerts"} shape="square" onClick={() => toggle("alerts")}><Bell /></IconButton>
        </div>
        {/* Only animate the incoming list. A retained exit would sit over the next list or trip. */}
        {menu ? (
          <motion.div key={menu} initial={{ opacity: 0, y: reduced ? 0 : -4 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : DURATION_QUICK, ease: EASE_SMOOTH_OUT }}
            className="min-h-0 overflow-y-auto overscroll-contain border-t border-hairline">
            {menu === "search" ? (
              <Input type="search" autoFocus aria-label={t.search} placeholder={t.search} value={query} onValueChange={setQuery}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                  // Restoring focus to the picker must not also activate it with this Enter.
                  event.preventDefault();
                  if (visible.length) choose(visible[0].id);
                }} className="p-2.5" />
            ) : null}
            {!visible.length ? <p role="status" className="p-3 text-body text-ink-secondary">{menu === "alerts" ? t.noAlerts : t.noResults}</p> : null}
            <ul>
              {visible.map(({ id, label, path, trip, hue }) => (
                <li key={id}>
                  <Button variant="ghost" shape="rounded" onClick={() => choose(id)} aria-pressed={id === selected} className="route-trip-row">
                    {trip ? (
                      <span className="route-thumbnail relative size-11 shrink-0 rounded-xl bg-surface-sunken">
                        <Avatar name={trip.driver} size="xs" className="absolute -right-1 -bottom-1 ring-2 ring-card" />
                      </span>
                    ) : <span data-hue={hue} className="size-2.5 shrink-0 rounded-full bg-(--hue)" />}
                    <span className="min-w-0 flex-1 text-left">
                      <span className={`block truncate ${id === selected ? "font-semibold" : ""}`}>{label}</span>
                      <span className="block truncate text-body text-ink-secondary">{menu === "alerts" ? alertFor(trip) : trip?.driver}</span>
                      <span className="sr-only">{position(path[0])} {path.length > 1 && position(path.at(-1)!)}</span>
                    </span>
                    {trip ? (
                      <span className="text-right tabular-nums">
                        {trip.arrival}
                        <span className="block text-xs text-ink-secondary">{t.left(minutes(trip.remainingMinutes))}</span>
                      </span>
                    ) : null}
                  </Button>
                </li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </motion.div>
      <div className="route-trip-panel">
        {!menu && (
          <AnimatePresence mode="wait">
            {item && trip && open ? (
              <motion.div key={item.id} className="route-panel-content" initial={{ opacity: 0, x: reduced ? 0 : "70%" }}
                animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: reduced ? 0 : "50%", transition: { duration: reduced ? 0 : 0.17 } }}
                transition={transition}>
                <TripDetail item={item} trip={trip} close={close} driverAction={driverAction} />
              </motion.div>
            ) : null}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
