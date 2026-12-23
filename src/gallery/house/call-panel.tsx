import { useEffect, useState } from "react";
import { CallPanel } from "@/house/conversation/call-panel";
import { Button } from "@/stacks/ui/button";
import { speech } from "./talk-data";

export default function PanelSample() {
  const [muted,setMuted] = useState(false);
  const [ended,end] = useState(false);
  const [seconds,tick] = useState(10);
  useEffect(() => {
    if (ended) return;
    const timer = setInterval(() => tick(n => n+1),1000);
    return () => clearInterval(timer);
  },[ended]);
  return ended ? <Button variant="outline" onClick={() => {end(false); tick(0); setMuted(false);}}>Restart sample call</Button> :
    <CallPanel name="Lena Vale" detail="North Pier · NP-482" className="mx-auto w-full max-w-lg"
      elapsedMs={seconds*1000} lines={speech.filter(row => row.seconds <= seconds)} muted={muted} onMute={setMuted} onHangUp={() => end(true)} />;
}
