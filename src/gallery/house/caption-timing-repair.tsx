import { useState } from "react";
import { CaptionTimingRepair, type Cue } from "@/house/files/recording-editor";

export default function SubtitleSample() {
  const [cues, setCues] = useState<[Cue, Cue]>([
    { number: 6, start: 2000, end: 7000, text: "We reached the inlet before dawn." },
    { number: 7, start: 5500, end: 10000, text: "The tide was still rising. No boats had left." },
  ]);
  return (
    <CaptionTimingRepair
      label="Subtitle alignment"
      subtitle="Harbour walk · English · Opening sequence"
      duration={12000}
      cues={cues}
      onSave={setCues}
    />
  );
}
