import { motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { num } from "@/house/format";
import { ChevronLeft, ChevronRight, Pause, Play } from "@/house/icons";
import { SideScroll } from "@/house/layout/side-scroll";
import { words } from "@/house/locale";
import { EASE_SMOOTH_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { slideStops } from "./record-metrics";

export interface CarouselProps {
  label: string;
  slides: readonly { id: string; content: ReactNode }[];
  /** Show one slide by default, or fit several in a wider container. */
  multiple?: boolean;
  autoplayMs?: number;
  className?: string;
}

export function Carousel({ label, slides, multiple, autoplayMs, className }: CarouselProps) {
  const t = words.parts.datagrid.carousel;
  const rail = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [stops, setStops] = useState<number[]>([]);
  const [offset, setOffset] = useState(0);
  const [paused, setPaused] = useState<boolean>();
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [hidden, setHidden] = useState(false);
  const stopped = paused ?? !!reduced;
  const active = stops.reduce((nearest, x, i) => Math.abs(offset - x) < Math.abs(offset - stops[nearest]) ? i : nearest, 0);

  useLayoutEffect(() => {
    const node = rail.current;
    if (!node) return;
    function measure() {
      if (!node) return;
      const starts = Array.from(node.children, item => (item as HTMLElement).offsetLeft);
      setStops(slideStops(starts, node.scrollWidth - node.clientWidth));
      setOffset(node.scrollLeft);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    measure();
    return () => observer.disconnect();
  }, [slides, multiple]);

  useEffect(() => {
    if (!autoplayMs) return;
    const sync = () => setHidden(document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [autoplayMs]);

  const behavior = reduced ? "instant" : "smooth";
  useEffect(() => {
    if (!autoplayMs || stopped || hover || focus || hidden || stops.length < 2) return;
    const id = window.setTimeout(() => {
      rail.current?.scrollTo({ left: stops[(active + 1) % stops.length], behavior });
    }, Math.max(1500, autoplayMs));
    return () => window.clearTimeout(id);
  }, [autoplayMs, stopped, hover, focus, hidden, stops, active, behavior]);

  function go(index: number) {
    if (stops[index] !== undefined) rail.current?.scrollTo({ left: stops[index], behavior });
  }
  if (!slides.length) return null;
  return <section aria-label={label} className={cn("@container mx-auto min-w-0 w-full max-w-3xl", className)}
    onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
    onFocus={() => setFocus(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false); }}
    onKeyDown={e => {
      if (rail.current?.contains(e.target as Node) && e.target !== rail.current) return;
      const keys: Record<string, number> = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: stops.length - 1 };
      if (!Object.hasOwn(keys, e.key)) return;
      e.preventDefault();
      go(keys[e.key]);
    }}>
    <SideScroll ref={rail} tabIndex={stops.length > 1 ? 0 : -1} onScroll={e => setOffset(e.currentTarget.scrollLeft)}
      className="relative flex snap-x snap-mandatory overscroll-x-contain rounded-(--r-card) [scrollbar-width:none]">
      {slides.map((slide, i) => <div key={slide.id} role="group" aria-label={`${t.slide} ${num(i + 1)} / ${num(slides.length)}`}
        className={cn("min-w-0 shrink-0 grow-0 basis-full snap-start", multiple && "p-1 @md:basis-1/2 @2xl:basis-1/3")}>
        {slide.content}
      </div>)}
    </SideScroll>
    {stops.length > 1 && <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
      <div aria-hidden className="flex flex-wrap items-center gap-1.5 px-1">
        {stops.map((x, i) => <motion.span key={x} layout={!reduced} transition={{ duration: 0.2, ease: EASE_SMOOTH_OUT }}
          className={cn("h-1.5 rounded-full", active === i ? "w-5 bg-ink" : "w-1.5 bg-fill")} />)}
      </div>
      <div className="ml-auto flex gap-1 max-sm:[&_button]:size-11!">
        {!!autoplayMs && <Button variant="ghost" aria-label={stopped ? t.play : t.pause} leadingIcon={stopped ? <Play /> : <Pause />} onClick={() => setPaused(!stopped)} />}
        <Button variant="outline" aria-label={t.previous} leadingIcon={<ChevronLeft />} disabled={!active} onClick={() => go(active - 1)} />
        <Button variant="outline" aria-label={t.next} leadingIcon={<ChevronRight />} disabled={active === stops.length - 1} onClick={() => go(active + 1)} />
      </div>
    </div>}
  </section>;
}
