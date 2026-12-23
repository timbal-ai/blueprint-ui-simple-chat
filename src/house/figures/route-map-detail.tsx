import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { minutes, num } from "@/house/format";
import { ArrowDown, Check, ChevronRight, Truck, X } from "@/house/icons";
import { words } from "@/house/locale";
import { EASE_SMOOTH_OUT } from "@/lib/motion";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";
import { SegmentedControl } from "@/house/controls/segmented-control";

import type { RouteMapProps } from "./route-map";
import type { MapTrack, RouteMapTrip } from "./route-map-model";

const t = words.routeMap;
const views = ["drive", "engine", "fuel", "tyres"] as const;
type View = typeof views[number];
type Readings = NonNullable<RouteMapTrip["telemetry"]>;

/** Each quarter of the local 7×7 turntable moves the camera to the next system. */
function Vehicle({ view, warning }: { view: View; warning: boolean }) {
  const reduced = useReducedMotion();
  const frame = useMotionValue(0);
  const backgroundPosition = useTransform(frame, (value) => {
    const n = (Math.round(value) % 48 + 48) % 48;
    return `${n % 7 * 100 / 6}% ${Math.floor(n / 7) * 100 / 6}%`;
  });
  useEffect(() => {
    const target = views.indexOf(view) * 12;
    const nearest = target + 48 * Math.round((frame.get() - target) / 48);
    const controls = animate(frame, nearest, { duration: reduced ? 0 : 0.64, ease: "easeInOut" });
    return () => controls.stop();
  }, [frame, view, reduced]);
  return (
    <motion.span aria-hidden className="route-van" style={{ backgroundPosition }}
      animate={{ x: view === "drive" ? "-21%" : "0%", scale: view === "drive" ? 0.87 : 1 }}
      transition={{ duration: reduced ? 0 : 0.52, ease: EASE_SMOOTH_OUT }}>
      {view === "drive" && warning ? <span className="route-tyre-warning" /> : null}
    </motion.span>
  );
}

function Speed({ trip }: { trip: RouteMapTrip }) {
  const reduced = useReducedMotion();
  const speed = useMotionValue(reduced ? trip.speed : 0);
  const formatted = useTransform(speed, (value) => num(value));
  useEffect(() => {
    const controls = animate(speed, trip.speed, { duration: reduced ? 0 : 0.94, ease: "easeOut" });
    return () => controls.stop();
  }, [speed, trip.speed, reduced]);
  return (
    <motion.span className="route-speed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.18 }}>
      <span className="text-center">
        <motion.span className="route-speed-value">{formatted}</motion.span>
        <span className="block uppercase">{trip.unit}</span>
      </span>
      <span className="sr-only">{`${t.gear}: ${trip.gear}`}</span>
      <span aria-hidden className="flex flex-col items-center gap-0.5">
        {["P", "N", "D", "R"].map((gear) => <span key={gear} className={gear === trip.gear ? "font-semibold text-ink" : ""}>{gear}</span>)}
      </span>
      <svg aria-hidden viewBox="0 0 50 100" fill="none" strokeWidth="3" strokeLinecap="round">
        <path d="M2 2a48 48 0 0 1 0 96" stroke="var(--hairline)" />
        <motion.path d="M2 2a48 48 0 0 1 0 96" stroke="var(--hue)" initial={{ pathLength: 0 }}
          animate={{ pathOffset: 0.32, pathLength: Math.min(0.68, trip.speed / (trip.unit === "mph" ? 160 : 260)) }}
          transition={{ duration: reduced ? 0 : 0.94, ease: "easeOut" }} />
      </svg>
    </motion.span>
  );
}

function Readout({ view, data }: { view: Exclude<View, "drive">; data: Readings }) {
  const [low, high] = data.normalF;
  const fuel = view === "fuel", engine = view === "engine";
  const value = engine ? data.engineF : fuel ? data.fuelPercent : data.pressurePsi;
  const unit = engine ? "°F" : fuel ? "%" : "psi";
  const target = engine ? (high + low) / 2 : data.targetPsi;
  const ratio = Math.max(0, Math.min(1, engine ? 0.5 + (value - target) / (3 * (high - low)) : fuel ? value / 100 : value / (target * 2)));
  const warning = !engine && !fuel && value < target;
  const caption = engine ? value < low ? t.cold : value > high ? t.hot : t.normal : fuel ? t.range(num(data.rangeMiles)) : data.tyre;
  const labels = engine ? [t.cold, t.normal, t.hot] : fuel ? [t.emptyTank, t.half, t.full] : [t.low, t.target(num(target)), t.high];
  return (
    <div className="route-readout text-body text-ink-secondary tabular-nums">
      <div className="flex items-baseline justify-between gap-2">
        <span><span className="text-2xl text-ink">{num(value)}</span> {unit}</span>
        <span className={warning ? "flex items-center gap-1 text-destructive" : ""}>{warning && <ArrowDown className="size-3.5" />}{caption}</span>
      </div>
      <div aria-hidden className="route-scale">
        {Array.from({ length: 69 }, (_, index) => {
          const tick = index / 68;
          const inBand = engine ? Math.abs(tick - 0.5) <= 1 / 6 : !fuel && tick >= 0.5 && tick < 0.58;
          const fill = !engine && tick <= ratio;
          return <i key={index} data-tick={warning && fill ? "low" : inBand || fill ? "active" : undefined} />;
        })}
        <span style={{ left: `${ratio * 100}%` }} />
      </div>
      <div className="flex justify-between gap-1 text-xs">{labels.map((label) => <span key={label}>{label}</span>)}</div>
    </div>
  );
}

interface TripDetailProps {
  item: MapTrack;
  trip: RouteMapTrip;
  driverAction?: RouteMapProps["driverAction"];
  close: () => void;
}

export function TripDetail({ item, trip, close, driverAction }: TripDetailProps) {
  const reduced = useReducedMotion();
  const [view, setView] = useState<View>("drive");
  const data = trip.telemetry;
  const showing = data ? view : "drive";
  const drive = showing === "drive";
  const low = data && data.pressurePsi < data.targetPsi;
  const action = useRef<HTMLButtonElement>(null);
  const notified = useRef(data?.notified);
  const progress = item.progress ?? 0;
  useEffect(() => {
    const justSent = !notified.current && data?.notified;
    notified.current = data?.notified;
    if (!justSent || showing !== "tyres") return;
    const timer = window.setTimeout(() => {
      setView("drive");
      action.current?.focus({ preventScroll: true });
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [data?.notified, showing]);
  const transition = { duration: reduced ? 0 : 0.35, ease: EASE_SMOOTH_OUT };
  const illustration = (
    <>
      {drive ? <span aria-hidden className="route-lanes" /> : null}
      <Vehicle view={showing} warning={Boolean(low && data?.notified)} />
      <AnimatePresence>{drive ? <Speed trip={trip} /> : null}</AnimatePresence>
    </>
  );
  return (
    <div className="route-detail" data-hue={item.hue} data-view={showing}>
      <motion.div className="route-trip-card glass-panel" layout={reduced ? false : "size"} transition={transition}>
        <div className="route-card-header flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="truncate text-heading font-medium">{item.label}</div>
            <div className="flex items-center gap-1 text-sm text-ink-secondary">
              <span className="truncate">{[trip.reference, item.from].filter(Boolean).join(" · ")}</span>
              {item.to && <><ChevronRight className="size-3 shrink-0" /><span className="truncate">{item.to}</span></>}
            </div>
          </div>
          <IconButton variant="outline" shape="square" size="sm" aria-label={t.close} onClick={close}><X /></IconButton>
        </div>
        {data ? (
          <Button ref={action} shape="rounded" variant="ghost" className="route-illustration" aria-expanded={!drive}
            aria-label={drive ? `${t.inspect} · ${num(trip.speed)} ${trip.unit} · ${t.gear} ${trip.gear}` : t.driving}
            onClick={() => setView(drive ? "engine" : "drive")}>
            {illustration}
          </Button>
        ) : <div className="route-illustration">{illustration}</div>}
        {data && showing !== "drive" ? (
          <motion.div className="route-systems" initial={{ opacity: 0, y: reduced ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={transition}>
            <SegmentedControl layout="stretch" size="md" aria-label={t.systems} value={showing}
              options={["engine", "fuel", "tyres"].map((value) => ({ value, label: t[value as Exclude<View, "drive">] }))}
              onValueChange={(value) => setView(value as View)} />
            <Readout view={showing} data={data} />
            {showing === "tyres" && low ? (
              <div className="route-driver flex items-center gap-2.5 text-body">
                <Avatar name={trip.driver} size="sm" />
                <span className="min-w-0 flex-1 truncate">{trip.driver}<span className="block text-ink-secondary">{t.driver}</span></span>
                {data.notified ? <span role="status" className="flex items-center gap-1"><Check className="size-4 text-(--status-green-ink)" />{t.notified}</span> : driverAction?.(item.id)}
              </div>
            ) : null}
          </motion.div>
        ) : null}
        <motion.div layout={reduced ? false : "position"} transition={transition} className="route-summary border-t border-hairline tabular-nums">
          <div className="flex justify-between gap-2 text-xs text-ink-secondary uppercase">
            <span className={trip.delayed ? "text-destructive" : "text-(--status-green-ink)"}>{trip.delayed ? t.delayed : t.onTime}</span>
            <span>{t.delivering(minutes(trip.remainingMinutes))}</span>
          </div>
          <div className="flex items-center gap-2 text-heading">
            <span>{trip.originCode}</span>
            <div role="progressbar" aria-label={t.progress} aria-valuenow={Math.round(progress * 100)} className="route-progress">
              <motion.div initial={{ x: reduced ? `${progress * 100}%` : 0 }} animate={{ x: `${progress * 100}%` }} transition={{ ...transition, duration: reduced ? 0 : 0.78 }}>
                <Truck className="size-6" />
              </motion.div>
            </div>
            <span>{trip.destinationCode}</span>
          </div>
          <div className="flex justify-between text-sm text-ink-secondary"><span>{trip.departure}</span><span>{trip.arrival}</span></div>
        </motion.div>
      </motion.div>
      <AnimatePresence>
        {drive && data?.reply ? (
          <motion.div role="status" className="route-reply glass-panel mt-3 flex items-center gap-3 p-3 text-body"
            initial={{ opacity: 0, x: reduced ? 0 : 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={transition}>
            <Avatar name={trip.driver} status="online" />
            <span className="min-w-0 wrap-anywhere">{trip.driver}<span className="block text-ink-secondary">{data.reply}</span></span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
