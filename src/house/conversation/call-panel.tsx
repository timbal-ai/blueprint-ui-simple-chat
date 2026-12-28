import { useEffect, useRef, useState, type ReactNode } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { toast } from "@/house/controls/toast";
import { clock } from "@/house/format";
import { AudioLines, Mic, MicOff } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { SpokenLine } from "./spoken-line";

export interface CallPanelProps {
  name: string;
  detail?: string;
  elapsedMs: number;
  lines: readonly { id: string; speaker: string; text: string }[];
  /** The microphone and hanging up, for whoever is in the call. Without them the panel follows somebody else's: an agent's, a colleague's. */
  muted?: boolean;
  onMute?: (muted: boolean) => void | Promise<void>;
  onHangUp?: () => void | Promise<void>;
  /** At the foot when the call is only followed: the way to its record, taking it over. */
  actions?: ReactNode;
  className?: string;
}

/** A call while it happens: who, for how long and what is being said, as one conversation that stays at its last line. */
export function CallPanel({name,detail,elapsedMs,muted = false,lines,onMute,onHangUp,actions,className}: CallPanelProps) {
  const say = words.parts.talk.call;
  const [busy,setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const last = lines.at(-1);
  useEffect(() => {
    if (box.current && following.current) box.current.scrollTop = box.current.scrollHeight;
  },[last?.id,last?.text]);
  async function mute() {
    setBusy(true);
    try { await onMute?.(!muted); }
    catch { toast.error(words.confirm.failed); }
    finally { setBusy(false); }
  }
  const Control = muted ? MicOff : Mic;
  return <section aria-label={name} className={cn("min-w-0 rounded-(--r-card) bg-card text-body wrap-anywhere text-ink shadow-(--shadow-surface) max-sm:[&_button]:min-h-11!",className)}>
    <header className="flex flex-wrap items-center gap-3 border-b border-hairline p-4">
      <Avatar name={name} size="md" />
      <div className="min-w-24 flex-1"><h3 className="text-heading font-medium">{name}</h3><p className="text-xs text-ink-secondary">{detail}</p></div>
      <div className="flex items-center gap-2"><AudioLines aria-hidden className="size-5 text-brand" /><span className="tabular-nums">{clock(elapsedMs)}</span></div>
    </header>
    <div role="log" aria-label={say.live} ref={box} className="max-h-72 min-h-40 space-y-1 overflow-y-auto p-4"
      onScroll={({currentTarget:el}) => { following.current = el.scrollHeight-el.scrollTop-el.clientHeight < 12; }}>
      {lines.map((row,i) => <SpokenLine key={row.id} speaker={row.speaker} first={lines[i-1]?.speaker !== row.speaker}>{row.text}</SpokenLine>)}
      {!last && <p>{say.waiting}</p>}
    </div>
    {onMute || onHangUp || actions ? <footer className="flex flex-wrap items-center justify-center gap-3 border-t border-hairline p-4">
      {onMute ? <>
        <span role="status" className="flex items-center gap-2 text-xs text-ink-secondary max-sm:w-full max-sm:justify-center sm:mr-auto">
          <Control aria-hidden className="size-4" />{muted ? say.muted : say.live}
        </span>
        <Button variant="outline" size="sm" disabled={busy} onClick={mute}>{muted ? say.unmute : say.mute}</Button>
      </> : null}
      {actions}
      {onHangUp ? <ConfirmButton variant="destructive" danger title={say.confirm} description={name} act={say.end} onConfirm={async () => {
        try { await onHangUp(); } catch (error) { toast.error(words.confirm.failed); throw error; }
      }} /> : null}
    </footer> : null}
  </section>;
}
