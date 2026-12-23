import { useState } from "react";
import { ComputerUseSession } from "@/house/assistant/computer-use-session";

export default function SessionSample() {
  const [paused, setPaused] = useState(false);
  const [entries, setEntries] = useState([
    { id: "a", at: "2026-09-11T08:15Z", text: "Opened the returns register" },
    { id: "b", at: "2026-09-11T08:16Z", text: "Located order R-810" },
  ]);
  function change(next: boolean) {
    setPaused(next);
    setEntries([...entries, { id: String(entries.length), at: new Date().toISOString(), text: next ? "Paused for review" : "Resumed matching returns" }]);
  }
  return <ComputerUseSession label="Match returns" className="mx-auto w-full max-w-xl" state={paused ? "paused" : "active"}
    cursor={{ x: 43, y: entries.length > 3 ? 82 : 56 }} entries={entries} reason="Check the order number before continuing."
    onPause={() => change(true)} onResume={() => change(false)} screen={
      <div className="p-5">
        <p className="mb-4 font-medium">Returns register</p>
        {["R-809", "R-810", "R-811"].map((order, i) => <p key={order} className="flex justify-between border-t border-hairline py-3">{order}<span>{["Cable", "Adapter", "Case"][i]}</span></p>)}
      </div>
    } />;
}
