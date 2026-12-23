import { useEffect, useRef, useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { toast } from "@/house/controls/toast";
import { clock } from "@/house/format";
import { AudioLines, Mic, MicOff } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";

export interface CallPanelProps {
  name: string;
  detail?: string;
  elapsedMs: number;
  muted: boolean;
  lines: readonly { id: string; speaker: string; text: string }[];
  onMute: (muted: boolean) => void | Promise<void>;
  onHangUp: () => void | Promise<void>;
  className?: string;
}

export function CallPanel({name,detail,elapsedMs,muted,lines,onMute,onHangUp,className}: CallPanelProps) {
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
    try { await onMute(!muted); }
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
    <div role="log" aria-label={say.live} ref={box} className="max-h-72 min-h-40 space-y-4 overflow-y-auto p-4"
      onScroll={({currentTarget:el}) => { following.current = el.scrollHeight-el.scrollTop-el.clientHeight < 12; }}>
      {lines.map(row => <div key={row.id} className="flex gap-3">
        <Avatar name={row.speaker} size="sm" />
        <div><p className="mb-1 font-medium">{row.speaker}</p><p className="text-sm whitespace-pre-wrap">{row.text}</p></div>
      </div>)}
      {!last && <p>{say.waiting}</p>}
    </div>
    <footer className="flex flex-wrap items-center justify-center gap-3 border-t border-hairline p-4">
      <span role="status" className="flex items-center gap-2 text-xs text-ink-secondary max-sm:w-full max-sm:justify-center sm:mr-auto">
        <Control aria-hidden className="size-4" />{muted ? say.muted : say.live}
      </span>
      <Button variant="outline" size="sm" disabled={busy} onClick={mute}>{muted ? say.unmute : say.mute}</Button>
      <ConfirmButton variant="destructive" danger title={say.confirm} description={name} act={say.end} onConfirm={async () => {
        try { await onHangUp(); } catch (error) { toast.error(words.confirm.failed); throw error; }
      }} />
    </footer>
  </section>;
}
