import { useState } from "react";
import { RecordingChapterMarks, type Chapter } from "@/house/files/recording-editor";
import { AudioPlayer } from "@/stacks/ui/audio-player";

export default function ChapterSample() {
  const [position, setPosition] = useState(195000);
  const [marks, setMarks] = useState<Chapter[]>([
    { start: 0, title: "The inlet" },
    { start: 405000, title: "Crossing the bar" },
  ]);
  return (
    <RecordingChapterMarks
      label="Chapter markers"
      subtitle="Tidal radio · Episode 8 · Harbour walk"
      duration={540000}
      marks={marks}
      position={position}
      onSave={setMarks}
      suggestedTitle="Underwater microphones"
      player={
        <AudioPlayer
          layout="compact"
          aria-label="Harbour walk"
          duration={540}
          defaultTime={195}
          onTimeUpdate={(time) => setPosition(time * 1000)}
        />
      }
    />
  );
}
