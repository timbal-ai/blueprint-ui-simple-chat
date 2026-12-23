import { BlockHeader } from "@/house/layout/block-header";
import { GlyphButton } from "@/house/controls/glyph-button";
import { ArrowLeft } from "@/house/icons";
import { useRef, useState, type ReactNode } from "react";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { useAction, type Choice } from "./model";
import { cn } from "@/lib/utils";

export interface ProductTourProps {
  steps: readonly (Choice & { tip: string; target: ReactNode; area?: "rail" | "filter" | "metrics" | "list" | "share" })[];
  heading?: string;
  description?: string;
  extra?: ReactNode;
  onEnd: (reason: "skip" | "finish") => void | Promise<void>;
}

/** Leave each live target mounted. Reserve room below it so the tip never hides the control. */
export function ProductTour({ steps, onEnd, heading, description, extra }: ProductTourProps) {
  const { tour: say, common } = words.work.access;
  const [index, setIndex] = useState(0);
  const { busy, run } = useAction();
  const root = useRef<HTMLElement>(null);
  function move(next: number) {
    setIndex(next);
    requestAnimationFrame(() => {
      const target = root.current?.querySelector<HTMLElement>("[data-tour-focus]");
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "nearest" });
    });
  }
  function end(reason: "skip" | "finish") {
    void run(async () => {
      await onEnd(reason);
      move(-1);
    });
  }
  if (!steps.length) return null;
  return (
    <section
      ref={root}
      aria-label={say.tour}
      className="min-w-0 text-body max-sm:[&_button]:min-h-11!"
      onKeyDown={(e) => {
        if (e.key === "Escape" && steps[index] && !busy) end("skip");
        if (e.target === e.currentTarget.querySelector("[data-tour-focus]")) {
          if (e.key === "ArrowLeft" && index > 0) move(index - 1);
          if (e.key === "ArrowRight" && index < steps.length - 1) move(index + 1);
        }
      }}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <BlockHeader title={heading ?? say.tour} line={description} />
        {steps[index] && (
          <div className="flex flex-wrap gap-1 rounded-2xl bg-surface-sunken p-1">
            {steps.map((x, i) => (
              <Button
                key={x.id}
                size="sm"
                variant={i === index ? "outline" : "ghost"}
                aria-pressed={i === index}
                disabled={busy}
                onClick={() => move(i)}
              >
                {num(i + 1)} · {x.label}
              </Button>
            ))}
          </div>
        )}
      </div>
      <div className={cn("relative grid min-w-0 gap-4 rounded-(--r-card) bg-surface-sunken p-3", extra && "lg:grid-cols-10")}>
        {steps.map(({ id, target, tip, label, area }, at) => (
          <div
            key={id}
            className={cn(
              "relative min-w-0",
              area === "rail" && "lg:col-span-2 lg:col-start-1 lg:row-span-3 lg:row-start-1",
              area === "filter" && "lg:col-span-7 lg:col-start-3 lg:row-start-1",
              area === "metrics" && "lg:col-span-8 lg:col-start-3 lg:row-start-2",
              area === "list" && "lg:col-span-4 lg:col-start-3 lg:row-start-3",
              area === "share" && "justify-self-end self-center lg:col-span-1 lg:col-start-10 lg:row-start-1",
              at === index && "z-10",
            )}
          >
            <div
              className={cn(
                "rounded-(--r-card) motion-safe:transition-opacity lg:h-full",
                at === index ? "ring-2 ring-brand ring-offset-2 ring-offset-card" : steps[index] && "opacity-75",
              )}
            >
              {target}
            </div>
            {at === index && (
              <aside
                tabIndex={-1}
                data-tour-focus=""
                aria-label={label}
                className={cn(
                  "relative mt-4 grid gap-1 rounded-(--r-card) bg-card p-4 text-body text-ink shadow-(--shadow-surface) outline-none",
                  area && "lg:absolute lg:w-72",
                  area === "rail"
                    ? "lg:top-0 lg:left-full lg:mt-0 lg:ml-4"
                    : area === "list"
                      ? "lg:bottom-full lg:mb-4"
                      : area === "share"
                        ? "lg:right-0 lg:top-full"
                        : "lg:top-full",
                )}
              >
                <p className="text-figure font-semibold">
                  <span className="mr-2 text-xs font-normal text-ink-secondary tabular-nums">
                    {num(at + 1)} / {num(steps.length)}
                  </span>
                  {label}
                </p>
                <p className="text-sm text-ink-secondary">{tip}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  <span className="mr-auto flex items-center gap-1" aria-hidden>
                    {steps.map((s, i) => (
                      <span key={s.id} className={i === index ? "h-1 w-3 rounded-full bg-ink" : "size-1 rounded-full bg-fill"} />
                    ))}
                  </span>
                  <Button variant="ghost" disabled={busy} onClick={() => end("skip")}>
                    {common.skip}
                  </Button>
                  {at > 0 && (
                    <GlyphButton label={common.back} disabled={busy} onClick={() => move(at - 1)}>
                      <ArrowLeft />
                    </GlyphButton>
                  )}
                  {at + 1 === steps.length ? (
                    <Button disabled={busy} onClick={() => end("finish")}>
                      {say.finish}
                    </Button>
                  ) : (
                    <Button disabled={busy} onClick={() => move(at + 1)}>{common.next}</Button>
                  )}
                </div>
              </aside>
            )}
          </div>
        ))}
        {extra && <div className={cn("lg:col-span-4 lg:col-start-7 lg:row-start-3", steps[index] && "opacity-75")}>{extra}</div>}
        {steps[index] && extra && (
          <div aria-hidden className="pointer-events-none absolute inset-0 rounded-(--r-card) bg-(--sidebar)/20" />
        )}
      </div>
      {!steps[index] && (
        <Button data-tour-focus="" variant="outline" className="justify-self-start" onClick={() => move(0)}>
          {say.start}
        </Button>
      )}
    </section>
  );
}
