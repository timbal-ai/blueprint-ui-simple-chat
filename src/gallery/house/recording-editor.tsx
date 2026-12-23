import { useState } from "react";
import { useSearchParams } from "react-router";
import { Slider } from "@/house/controls/slider";
import { RecordingEditor, type Cue, type Chapter } from "@/house/files/recording-editor";
import { timestamp } from "@/house/files/timecodes";

const lines = [
  { start:0,end:4200,text:"We reached the inlet before dawn." },
  { start:4200,end:9600,text:"The tide was still rising. No boats had left." },
  { start:9600,end:13000,text:"Then the mist lifted." },
  { start:13000,end:18000,text:"We could see the whole bay." },
];

export default function RecordingSample() {
  const [query] = useSearchParams();
  const clip = query.get("clip")?.match(/^(\d+)-(\d+)$/);
  const initial = clip ? { start:Number(clip[1]), end:Number(clip[2]), title:query.get("title")?.slice(0,200) || undefined } : undefined;
  const [position,setPosition] = useState(57000);
  const [marks,setMarks] = useState<Chapter[]>([{ start:0,title:"The inlet" }, { start:90000,title:"Crossing the bar" }]);
  const [cues,setCues] = useState<[Cue,Cue]>([{ ...lines[0], end:5400 },lines[1]]);
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <RecordingEditor mode="clip" label="Field notes · Excerpt" duration={18000} lines={lines} initial={initial}
        onSave={({ start,end,title }) => `?clip=${start}-${end}&title=${encodeURIComponent(title)}`} />
      <RecordingEditor mode="captions" label="Subtitles · Opening" duration={10000} cues={cues} onSave={setCues} />
      <RecordingEditor mode="chapters" label="Episode 8 · Chapters" duration={180000} marks={marks} position={position} onSave={setMarks}
        player={<Slider aria-label="Playhead" value={[position]} max={180000} step={1000} formatValue={timestamp} onValueChange={([value]) => setPosition(value)} />} />
    </div>
  );
}
