import { useState } from "react";
import { Heart, Star, ThumbsUp } from "@/house/icons";
import { num } from "@/house/format";
import { attempt, reactionTotal } from "./moving";
import "@/styles/launch-menu.css";

export interface ReactionButtonProps {
  label: string;
  kind?: "heart" | "star" | "like";
  /** Controlled counts already include this viewer's current vote. */
  count?: number;
  pressed?: boolean;
  defaultPressed?: boolean;
  onChange?: (value: boolean) => void | Promise<void>;
}

export function ReactionButton({ label, kind = "heart", count, pressed, defaultPressed = false, onChange }: ReactionButtonProps) {
  const [local, setLocal] = useState(defaultPressed);
  const [busy, setBusy] = useState(false);
  const active = pressed ?? local;
  const Icon = { heart: Heart, star: Star, like: ThumbsUp }[kind];
  return <button type="button" className="launch-reaction" aria-label={label} aria-pressed={active} aria-busy={busy}
    data-kind={kind} onClick={async () => {
      if (busy) return;
      setBusy(true);
      if (await attempt(() => onChange?.(!active))) setLocal(!active);
      setBusy(false);
    }}>
    <Icon aria-hidden className="size-4" />
    {count !== undefined && <span key={String(active)} aria-live="polite" className="launch-change">
      {num(reactionTotal(count, pressed ?? defaultPressed, active))}
    </span>}
  </button>;
}
