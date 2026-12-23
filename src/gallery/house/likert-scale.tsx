import { useState } from "react";
import { LikertScale } from "@/house/controls/likert-scale";

export default function LikertScaleSample() {
  const [, save] = useState<Record<string, number>>({});
  return (
    <div className="mx-auto w-full max-w-3xl">
      <LikertScale label="Workshop feedback" statements={[
        { id: "brief", label: "The brief was clear." },
        { id: "practice", label: "I had enough time to practice." },
        { id: "coach", label: "The coach answered my questions." },
        { id: "tools", label: "I can use these tools at work." },
      ]} onSubmit={save} />
    </div>
  );
}
