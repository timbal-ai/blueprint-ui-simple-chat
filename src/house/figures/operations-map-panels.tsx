import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import { SegmentedControl } from "@/house/controls/segmented-control";
import { num, time } from "@/house/format";
import {
  ArrowLeft, Bell, Box, Building, ChevronDown, ChevronRight, ClockHistory, Layers, Map as MapIcon, Pause, Play,
  Route, Search, TriangleAlert, Truck, X,
} from "@/house/icons";
import { words } from "@/house/locale";
import { DURATION_FAST, EASE_SMOOTH_OUT } from "@/lib/motion";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";
import { Input } from "@/stacks/ui/input";
import { Slider } from "@/house/controls/slider";
import { Switch } from "@/stacks/ui/switch";

import { layerKeys, type OperationItem, type OperationsEvent, type OperationsLayer, type OperationsLayers } from "./operations-map-model";
import type { useOperationsClock } from "./use-operations-clock";
import { position } from "./route-map-model";

const t = words.operations;
const symbols = { vehicles: Truck, sites: Building, assets: Box, incidents: TriangleAlert, zones: MapIcon, routes: Route };
const format = (at: number) => time(new Date(at).toISOString());
type Clock = ReturnType<typeof useOperationsClock>;
export type BoardPanel = "summary" | "layers" | "search" | "feed" | OperationItem["layer"] | null;

interface DirectoryProps {
  title: string;
  items: OperationItem[];
  selected: string | null;
  panel: BoardPanel;
  change: (panel: BoardPanel) => void;
  layers: OperationsLayers;
  toggle: (key: OperationsLayer) => void;
  choose: (id: string) => void;
  clock: Clock;
  hasFeed: boolean;
}

export function OperationsDirectory({ title, items, selected, panel, change, layers, toggle, choose, clock, hasFeed }: DirectoryProps) {
  const [term, setTerm] = useState("");
  const reduced = useReducedMotion();
  const counts = new Map<OperationItem["layer"], number>();
  for (const { layer } of items) counts.set(layer, (counts.get(layer) ?? 0) + 1);
  // One kind of thing on the map: its list is the summary, not a row that opens it.
  const only = counts.size === 1 ? [...counts.keys()][0] : null;
  const content = only && (panel === null || panel === "summary" || panel === "feed") ? only : panel ?? "summary";
  const list = items.filter((item) => content === "search"
    ? [item.label, item.trip?.driver, item.trip?.reference, item.from, item.to, item.note].join(" ").toLowerCase().includes(term.toLowerCase().trim())
    : item.layer === content);
  const control = (key: BoardPanel) => {
    setTerm("");
    change(key === panel ? null : key);
  };
  const heading = (
    <span className="min-w-0 text-left">
      <span className="line-clamp-2 text-heading font-semibold">{title}</span>
      <span className="flex items-center gap-1.5 text-xs font-normal text-ink-secondary tabular-nums">
        <span data-hue={clock.latest ? "green" : "blue"} className="size-2 shrink-0 rounded-full bg-(--hue)" />
        <span className="truncate">{clock.latest ? t.updated : t.replay} {format(clock.now)}</span>
      </span>
    </span>
  );
  return (
    <div className="ops-directory glass-panel">
      <div className="ops-directory-head flex items-center gap-1">
        <div className="ops-wide min-w-0 flex-1">{heading}</div>
        <Button variant="ghost" shape="rounded" className="ops-compact ops-overview" aria-label={t.overview}
          aria-expanded={panel === "summary"} onClick={() => control("summary")}>
          {heading}<ChevronDown className="size-3.5 shrink-0" />
        </Button>
        <IconButton aria-label={t.search} aria-expanded={panel === "search"} onClick={() => control("search")}><Search /></IconButton>
        <IconButton aria-label={t.layers} aria-expanded={panel === "layers"} onClick={() => control("layers")}><Layers /></IconButton>
        {hasFeed && <IconButton className="ops-compact" aria-label={t.feed} aria-expanded={panel === "feed"} onClick={() => control("feed")}><Bell /></IconButton>}
      </div>
      <motion.div key={content} className="ops-directory-body min-h-0 overflow-y-auto overscroll-contain border-t border-hairline"
        initial={{ opacity: 0, y: reduced ? 0 : -4 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : DURATION_FAST, ease: EASE_SMOOTH_OUT }}>
        {content === "layers" ? (
          <div className="grid gap-2 px-4 py-3">
            {layerKeys.map((key) => {
              const available = key === "routes" ? counts.has("routes") || counts.has("vehicles")
                : key === "density" ? counts.has("assets") || counts.has("sites") || counts.has("incidents") : counts.has(key);
              return available ? (
                <Switch key={key} checked={layers[key]} onCheckedChange={() => toggle(key)} label={t[key]} side="left" size="sm" className="ops-switch" />
              ) : null;
            })}
          </div>
        ) : content === "summary" || content === "feed" ? (
          <div className="py-1">
            {Array.from(counts, ([layer, count]) => {
              const Mark = symbols[layer];
              return (
                <Button key={layer} shape="rounded" variant="ghost" className="ops-row" onClick={() => control(layer)}>
                  <Mark className="size-4 text-ink-secondary" />
                  <span className="flex-1">{t[layer]}</span>
                  <span className="tabular-nums">{num(count)}</span>
                  <ChevronRight className="size-3.5 text-ink-tertiary" />
                </Button>
              );
            })}
          </div>
        ) : (
          <>
            {content === "search" ? (
              <Input type="search" className="p-2.5" placeholder={t.search} aria-label={t.search} autoFocus value={term} onValueChange={setTerm}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                  event.preventDefault();
                  if (list.length) choose(list[0].id);
                }} />
            ) : content === only ? null : (
              <div className="flex items-center gap-1 px-1.5 py-1 text-body font-medium">
                <IconButton aria-label={t.overview} size="sm" onClick={() => change("summary")}><ArrowLeft /></IconButton>{t[content]}
              </div>
            )}
            {list.length === 0 && <p className="p-4 text-body text-ink-secondary" role="status">{t.noMatch}</p>}
            {list.map((item) => (
              <Button key={item.id} aria-pressed={item.id === selected} className="ops-row" variant="ghost" shape="rounded" onClick={() => choose(item.id)}>
                {item.trip ? <span className="route-thumbnail size-9 shrink-0 rounded-lg" /> : <ItemMark item={item} />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{item.label}</span>
                  <Second>{item.trip?.driver ?? item.note ?? (content === only ? null : t[item.layer])}</Second>
                </span>
                {item.trip && <span className="text-xs tabular-nums">{item.trip.arrival}</span>}
              </Button>
            ))}
          </>
        )}
      </motion.div>
    </div>
  );
}

/** The mark it has on the map: a pin's glyph for a place or an incident, its colour for the rest. */
function ItemMark({ item }: { item: OperationItem }) {
  if (item.layer === "sites") return <Building className="size-4 shrink-0 text-ink-secondary" />;
  if (item.layer === "incidents") return <TriangleAlert className="size-4 shrink-0 text-destructive" />;
  return <span data-hue={item.hue} className="size-2.5 shrink-0 rounded-full bg-(--hue)" />;
}

function Second({ children }: { children: string | null }) {
  return children ? <span className="block truncate text-xs text-ink-secondary">{children}</span> : null;
}

export function OperationsFeed({ events, items, alerts, setAlerts, choose, close }: {
  events: OperationsEvent[]; items: OperationItem[]; choose: (id: string) => void; close: () => void;
  alerts: boolean; setAlerts: (value: boolean) => void;
}) {
  const warnings = events.filter((entry) => entry.alert);
  const visible = alerts ? warnings : events;
  const byId = new Map(items.map((item) => [item.id, item]));
  return (
    <div className="ops-feed glass-panel">
      <div className="flex items-center gap-1 p-2">
        <div className="min-w-0 flex-1">
          <SegmentedControl size="sm" layout="stretch" aria-label={t.feed} value={alerts ? "alerts" : "activity"}
            options={[{ value: "activity", label: t.activity }, { value: "alerts", label: `${t.alerts} ${num(warnings.length)}` }]}
            onValueChange={(value) => setAlerts(value === "alerts")} />
        </div>
        <IconButton className="ops-compact" aria-label={words.controls.close} onClick={close}><X /></IconButton>
      </div>
      <div className="min-h-0 overflow-y-auto overscroll-contain pb-1">
        {!visible.length && <p role="status" className="p-4 text-body text-ink-secondary">{alerts ? t.noAlerts : t.noActivity}</p>}
        {visible.map((entry) => {
          const item = byId.get(entry.targetId)!;
          const Icon = entry.alert ? TriangleAlert : symbols[item.layer];
          return (
            <Button key={entry.id} variant="ghost" shape="rounded" className="ops-row" onClick={() => choose(entry.targetId)}>
              <Icon className={entry.alert ? "size-4 shrink-0 text-destructive" : "size-4 shrink-0 text-ink-secondary"} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body font-medium">{entry.title}</span>
                <span className="mt-0.5 flex justify-between gap-1 text-xs text-ink-secondary">
                  <span className="truncate">{item.label}</span><span className="tabular-nums">{format(entry.at)}</span>
                </span>
              </span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}

export function LocationDetail({ item, events, close }: { item: OperationItem; events: OperationsEvent[]; close: () => void }) {
  const Icon = symbols[item.layer];
  return (
    <div className="glass-panel p-4 text-body">
      <div className="flex items-center gap-2">
        <Icon className="size-5 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="text-heading font-medium wrap-anywhere">{item.label}</div>
          <div className="text-xs text-ink-secondary">{t[item.layer]}</div>
        </div>
        <IconButton aria-label={words.controls.close} onClick={close}><X /></IconButton>
      </div>
      {item.note && <p className="mt-3 wrap-anywhere">{item.note}</p>}
      {item.path.length === 1 && <p className="mt-2 text-xs text-ink-secondary tabular-nums">{position(item.path[0])}</p>}
      {item.from && item.to && <p className="mt-2">{item.from} → {item.to}</p>}
      {events.filter((event) => event.targetId === item.id).slice(0, 3).map((entry) => (
        <div key={entry.id} className="mt-3 flex items-baseline justify-between gap-2 border-t border-hairline pt-3">
          <span className="wrap-anywhere">{entry.title}</span>
          <span className="shrink-0 text-xs text-ink-secondary tabular-nums">{format(entry.at)}</span>
        </div>
      ))}
    </div>
  );
}

export function Playback({ clock, events }: { clock: Clock; events: OperationsEvent[] }) {
  const { start, end, now, latest, playing, speed, setSpeed, toggle, seek } = clock;
  const duration = end - start;
  const step = Math.max(1, Math.round(duration / 240));
  return (
    <div className="ops-playback glass-panel flex items-center gap-3 px-3 text-body tabular-nums">
      <IconButton aria-label={playing ? t.pause : t.play} variant="solid" onClick={toggle}>
        {playing ? <Pause /> : <Play />}
      </IconButton>
      <div className="ops-clock min-w-20">
        <div className="font-medium">{format(now)}</div>
        <div className="text-xs text-ink-secondary">{latest ? t.latest : t.replay}</div>
      </div>
      <div className="ops-scrubber relative min-w-0 flex-1">
        <div aria-hidden className="ops-event-rail absolute inset-x-2 top-0">
          {events.map((event) => event.at >= start && event.at <= end && (
            <i key={event.id} data-hue={event.alert ? "rose" : "grey"} style={{ left: `${(event.at - start) / duration * 100}%` }} />
          ))}
        </div>
        <Slider size="sm" aria-label={t.history} min={0} max={duration} step={step}
          value={[now - start]} formatValue={(elapsed) => format(start + elapsed)}
          onValueChange={([elapsed]) => seek(elapsed >= duration - step / 2 ? null : start + elapsed)} />
        <div className="flex justify-between text-xs text-ink-secondary" aria-hidden>
          {[0, 0.25, 0.5, 0.75, 1].map((part) => <span key={part}>{format(start + duration * part)}</span>)}
        </div>
      </div>
      <Button variant="ghost" size="sm" aria-label={`${t.rate}: ${num(speed)}×`} onClick={() => setSpeed(speed === 240 ? 1 : speed === 1 ? 60 : speed * 2)}>
        {num(speed)}×
      </Button>
      <IconButton aria-label={t.latest} disabled={latest} onClick={() => seek(null)}><ClockHistory /></IconButton>
    </div>
  );
}
