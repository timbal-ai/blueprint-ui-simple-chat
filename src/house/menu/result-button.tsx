import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Tick } from "@/house/icons";
import { words } from "@/house/locale";
import { EASE_SMOOTH_OUT } from "@/lib/motion";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { attempt } from "./moving";
import "@/styles/launch-menu.css";

export interface ResultButtonProps {
  label: string;
  working?: string;
  done: string;
  secondary?: boolean;
  field?: { label: string; initial?: string; submit?: string };
  disabled?: boolean;
  onRun: (value: string) => void | Promise<void>;
}

/** For reversible or read-only actions; irreversible actions use ConfirmButton. */
export function ResultButton({ label, working, done, field, disabled, onRun, secondary }: ResultButtonProps) {
  const say = words.parts.moving.result;
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [draft, setDraft] = useState<string>();
  const root = useRef<HTMLDivElement>(null);
  const editing = draft !== undefined;
  const busy = phase === "busy";
  const complete = phase === "done";
  useEffect(() => {
    if (!complete) return;
    const timer = setTimeout(() => setPhase("idle"), 1600);
    return () => clearTimeout(timer);
  }, [complete]);
  function close(next: "idle" | "done") {
    const restore = editing && (root.current?.contains(document.activeElement) || document.activeElement === document.body);
    setDraft(undefined);
    setPhase(next);
    if (restore) requestAnimationFrame(() => root.current?.querySelector("button")?.focus());
  }
  async function run() {
    if (disabled || busy || complete) return;
    if (field && !editing) return setDraft(field.initial ?? "");
    if (editing && !draft.trim()) return;
    setPhase("busy");
    if (await attempt(() => onRun(draft?.trim() ?? ""))) close("done");
    else setPhase("error");
  }
  const caption = busy ? working ?? say.working : complete ? done : phase === "error" ? say.retry : editing ? field?.submit ?? say.save : label;
  return <motion.div ref={root} layout transition={{ duration: reduced ? 0 : 0.18, ease: EASE_SMOOTH_OUT }}
    className="launch-result inline-flex max-w-full flex-wrap items-center gap-2" onKeyDown={e => {
      if (!editing || busy) return;
      if (e.key === "Escape") { e.stopPropagation(); close("idle"); }
      if (e.key === "Enter" && e.target instanceof HTMLInputElement && !e.nativeEvent.isComposing) {
        e.preventDefault(); void run();
      }
    }}>
    {editing && field && <Input autoFocus aria-label={field.label} placeholder={field.label} value={draft} readOnly={busy}
      onChange={e => { setDraft(e.target.value); setPhase("idle"); }} />}
    <Button type="button" size="sm" variant={secondary || complete || phase === "error" ? "secondary" : "primary"}
      aria-busy={busy} aria-disabled={busy || complete} disabled={disabled || (editing && !draft.trim())} onClick={() => void run()}>
      <span aria-live="polite"><span key={phase} className={`launch-change ${complete ? "text-success-text" : phase === "error" ? "text-destructive" : ""}`}>
        {complete && <Tick className="size-4" />}{caption}
      </span></span>
    </Button>
    {editing && <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => close("idle")}>{say.cancel}</Button>}
  </motion.div>;
}
