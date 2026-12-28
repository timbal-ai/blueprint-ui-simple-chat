import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { dateTime, num } from "@/house/format";
import { words } from "@/house/locale";
import { EASE_SMOOTH_OUT } from "@/lib/motion";
import { remaining } from "./remaining";
import "@/styles/overlay.css";

function Digit({ value }: { value: string }) {
  const reduce = useReducedMotion();
  return <span className="window-digit" aria-hidden>
    {value}
    {!reduce && <AnimatePresence initial={false}>
      <motion.span key={`top-${value}`} className="window-flap" style={{ clipPath: "inset(0 0 50%)" }}
        exit={{ rotateX: -90, zIndex: 1 }} transition={{ duration: 0.1, ease: EASE_SMOOTH_OUT }}>{value}</motion.span>
      <motion.span key={`bottom-${value}`} className="window-flap" style={{ clipPath: "inset(50% 0 0)" }}
        initial={{ rotateX: 90 }} animate={{ rotateX: 0 }} exit={{ rotateX: 0, transition: { duration: 0.1 } }}
        transition={{ duration: 0.13, delay: 0.1, ease: EASE_SMOOTH_OUT }}>{value}</motion.span>
    </AnimatePresence>}
  </span>;
}

export function Countdown({ until, label, done }: { until: string; label: string; done?: string }) {
  const text = words.parts.windows.countdown;
  const deadline = Date.parse(until);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    let timer: number;
    function tick() {
      const time = Date.now();
      setNow(time);
      if (time < deadline) timer = window.setTimeout(tick, (deadline - time) % 1000 || 1000);
    }
    timer = window.setTimeout(tick, 0);
    return () => window.clearTimeout(timer);
  }, [deadline]);
  const units = remaining(deadline, now);
  const captions = [text.days, text.hours, text.minutes, text.seconds];
  return (
    <section className="window-card @container/countdown mx-auto grid w-full max-w-md content-center gap-4 p-4 text-center sm:py-6">
      <h2 className="text-heading font-medium">{label}</h2>
      {units ? <div role="timer" className="grid grid-cols-2 gap-x-2 gap-y-4 @3xs/countdown:grid-cols-4">
        {units.map((n, i) => <div className="grid gap-2" key={captions[i]}>
          <div className="flex justify-center gap-0.5 text-2xl tabular-nums">
            <span className="sr-only">{num(n)}</span>
            {Array.from(num(n).padStart(2, "0"), (value, j) => <Digit key={j} value={value} />)}
          </div>
          <span className="text-xs text-ink-secondary">{captions[i]}</span>
        </div>)}
      </div> : <p role="status" className="text-sm">{Number.isFinite(deadline) ? done ?? text.done : words.controls.empty}</p>}
      {Number.isFinite(deadline) && <time className="text-body text-ink-secondary" dateTime={until}>{dateTime(until)}</time>}
    </section>
  );
}
