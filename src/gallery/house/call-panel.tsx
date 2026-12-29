import { useMemo, useState } from "react";

import { CallPanel } from "@/house/conversation/call-panel";
import type { LiveVoice } from "@/house/conversation/live-lanes";
import { activeLine } from "@/house/conversation/model";
import { useNow } from "@/house/live/use-now";
import { Button } from "@/stacks/ui/button";
import { speech } from "./talk-data";

/** Your own call, with its sound, and one that somebody else is having. */
export default function PanelSample() {
  const now = useNow();
  const [start, setStart] = useState(() => Date.now() - 12_000);
  const [muted, setMuted] = useState(false);
  const [ended, setEnded] = useState(false);
  const seconds = Math.max(0, Math.floor((now - start) / 1000));
  const lines = speech.filter((row) => row.seconds <= seconds);
  const speaker = speech[activeLine(speech, seconds)]?.speaker;
  const voice = useMemo<LiveVoice>(() => ({
    speakers: ["Noa Hill", "Lena Vale"],
    speaking: speaker,
    level: () => 0.16 + 0.13 * Math.sin(performance.now() / 90) + 0.1 * Math.sin(performance.now() / 37),
  }), [speaker]);
  return (
    <div className="mx-auto grid w-full max-w-5xl items-start gap-4 lg:grid-cols-2">
      {ended ? <Button variant="outline" onClick={() => { setEnded(false); setStart(Date.now()); setMuted(false); }}>Restart sample call</Button> :
        <CallPanel name="Lena Vale" detail="North Pier · NP-482" elapsedMs={seconds * 1000} voice={voice} lines={lines} muted={muted} onMute={setMuted} onHangUp={() => setEnded(true)} />}
      <CallPanel name="+34 600 555 014" detail="Answered by Front desk" elapsedMs={seconds * 1000} lines={lines} actions={<Button variant="outline" size="sm" onClick={() => setStart(Date.now())}>Follow from the start</Button>} />
    </div>
  );
}
