import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { toast } from "@/house/controls/toast";
import { clock } from "@/house/format";
import { Mic, MicOff, Phone } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { LiveLanes, type LiveVoice } from "./live-lanes";
import { SpokenLine } from "./spoken-line";
import { saidUntil } from "./talk-lanes";
import { TalkTrack } from "./talk-track";
import "@/styles/talk.css";

export interface CallPanelProps {
  /** Who is on the line. On a record that already says so, what this region is: "Conversation". */
  name: string;
  detail?: string;
  /** The page says who it is: no face beside the name. */
  plain?: boolean;
  /** Inside a `Pane`, whose own line already says who and for how long: no card and no header, and the words take the height left. */
  bare?: boolean;
  elapsedMs: number;
  /** `seconds` from the start of the call: with them the turns are drawn, a lane a speaker. */
  lines: readonly { id: string; speaker: string; text: string; seconds?: number }[];
  /** The sound itself, for whoever is in the call: the lanes then move with the voices. */
  voice?: LiveVoice;
  /** What the call is doing, in a word or two: connecting, listening, thinking. */
  status?: string;
  /** The microphone and hanging up, for whoever is in the call. Without them the panel follows somebody else's: an agent's, a colleague's. */
  muted?: boolean;
  onMute?: (muted: boolean) => void | Promise<void>;
  onHangUp?: () => void | Promise<void>;
  /** At the foot when the call is only followed: the way to its record, taking it over. */
  actions?: ReactNode;
  className?: string;
}

/** A call while it happens: who, for how long, whose turn it is and what is being said, as one conversation that stays at its last line. */
export function CallPanel({name,detail,plain,bare = false,elapsedMs,muted = false,lines,voice,status,onMute,onHangUp,actions,className}: CallPanelProps) {
  const say = words.parts.talk.call;
  const [busy,setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const last = lines.at(-1);
  const end = Math.max(1,Math.floor(elapsedMs/1000));
  const timed = useMemo(() => lines.flatMap(({seconds,speaker,text}) => seconds === undefined ? [] : [{seconds,speaker,text}]),[lines]);
  const speaking = timed.length && end <= Math.ceil(saidUntil(timed,timed.length-1,Infinity)) ? timed.at(-1)!.speaker : undefined;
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
  // In a pane it starts where the pane's own title does.
  const inset = bare ? "px-(--pane-inset)" : "px-4";
  // Who speaks and what is said end at the same edge, however wide the pane is.
  const lanes = cn("pt-5", inset, bare && "box-content max-w-(--sheet-reading)");
  return <section aria-label={name} className={cn("min-w-0 text-body wrap-anywhere text-ink max-sm:[&_button]:min-h-11!",bare ? "flex min-h-0 flex-1 flex-col" : "rounded-(--r-card) bg-card shadow-(--shadow-surface)",className)}>
    {bare ? null : <header className="flex flex-wrap items-center gap-3 px-4 pt-4">
      {plain ? null : /\p{L}/u.test(name) ? <Avatar name={name} size="md" /> :
        <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-fill text-ink-secondary"><Phone className="size-4" /></span>}
      <div className="min-w-24 flex-1"><h3 className="text-heading font-medium">{name}</h3>{detail ? <p className="text-xs text-ink-secondary">{detail}</p> : null}</div>
      <p className="flex items-center gap-2 text-ink-secondary">
        <span aria-hidden className="talk-on" /><span>{status ?? say.live}</span><span className="text-ink tabular-nums">{clock(elapsedMs)}</span>
      </p>
    </header>}
    {voice ? <LiveLanes voice={voice} className={lanes} /> : timed.length ? <TalkTrack heard lines={timed} end={end} speaking={speaking} className={lanes} /> : null}
    <div role="log" aria-label={say.live} ref={box} className={cn("mt-4 min-h-40 space-y-1 overflow-y-auto border-t border-hairline py-4",inset,bare ? "flex-1 *:max-w-(--sheet-reading)" : "max-h-96")}
      onScroll={({currentTarget:el}) => { following.current = el.scrollHeight-el.scrollTop-el.clientHeight < 12; }}>
      {lines.map((row,i) => <SpokenLine key={row.id} speaker={row.speaker} first={lines[i-1]?.speaker !== row.speaker} at={row.seconds === undefined ? undefined : clock(row.seconds*1000)}>{row.text}</SpokenLine>)}
      {!last && <p className="text-ink-secondary">{say.waiting}</p>}
    </div>
    {onMute || onHangUp || actions ? <footer className={cn("flex flex-wrap items-center justify-center gap-3 border-t border-hairline py-4",inset)}>
      {onMute ? <>
        <span role="status" className="flex items-center gap-2 text-xs text-ink-secondary max-sm:w-full max-sm:justify-center sm:mr-auto">
          <Control aria-hidden className="size-4" />{muted ? say.muted : say.open}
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
