import type { ComponentProps } from "react";
import { Panel } from "@/house/layout/panel";
import { cn } from "@/lib/utils";

export function Frame({ className, ...props }: ComponentProps<typeof Panel>) {
  return <Panel {...props} className={cn("@container text-body text-ink wrap-anywhere tabular-nums max-sm:[&_button:not([role=switch])]:min-h-11!", className)} />;
}

/** The marker is always in the same domain as the two readings. */
export function Bullet({ value, marker, forecast }: { value: number; marker: number; forecast?: number }) {
  return (
    <div aria-hidden className="relative my-3 h-2 rounded-full bg-fill">
      {forecast !== undefined && <span className="absolute inset-y-0 rounded-full bg-ink-tertiary" style={{ width: `${100 * forecast}%` }} />}
      <span className="absolute inset-y-0 rounded-full bg-brand" style={{ width: `${100 * value}%` }} />
      <span className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-ink" style={{ left: `${100 * marker}%` }} />
    </div>
  );
}
