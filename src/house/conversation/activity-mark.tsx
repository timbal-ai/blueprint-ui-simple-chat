import { Square, Tick, X } from "@/house/icons";
import { cn } from "@/lib/utils";
import { lights } from "./signals";
import "./conversation.css";

type Activity = "running" | "pending" | "done" | "failed" | "stopped";

export function ActivityMark({ state, large = false, inherit = false }: { state: Activity; large?: boolean; inherit?: boolean }) {
  if (state === "running") {
    return (
      <svg aria-hidden viewBox="0 0 16 16" className="size-4 shrink-0 fill-current">
        <g opacity={0.12}>
          {lights.map(({ cx, cy }, i) => <circle key={i} cx={cx} cy={cy} r={1.2} />)}
        </g>
        <g className="text-ink-secondary">
          <circle cx={8} cy={8} r={1.2} />
          {[0, 1, 2, 3].map((phase) => (
            <g key={phase} className="conversation-phase" opacity={phase === 0 ? 1 : 0} style={{ animationDelay: `${phase * 200 - 800}ms` }}>
              {lights.map(({ cx, cy, centre, phases }, i) => !centre && phases[phase] && <circle key={i} cx={cx} cy={cy} r={1.2} />)}
            </g>
          ))}
        </g>
      </svg>
    );
  }
  const Glyph = state === "done" ? Tick : state === "failed" ? X : Square;
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center", large ? "size-5" : "size-4")}>
      <span className={cn(
        "grid place-items-center rounded-full",
        large ? "size-4.5" : "size-3.5",
        state === "pending" ? "conversation-pending text-ink-tertiary" : "border border-current",
        state === "stopped" && "text-ink-secondary",
        !inherit && state === "done" && "text-success",
        !inherit && state === "failed" && "text-danger",
      )}>
        {state !== "pending" && <Glyph className={cn(large ? "size-3.5" : "size-2.5", state === "stopped" && "conversation-stopped")} />}
      </span>
    </span>
  );
}
