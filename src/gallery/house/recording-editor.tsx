import { useSearchParams } from "react-router";
import { RecordingEditor } from "@/house/files/recording-editor";

const script = [
  "How early did you get down to the pier?",
  "We reached the inlet before dawn. The tide was still rising.",
  "Was it quiet at that hour?",
  "Under the water it was already rush hour.",
  "The engines were louder than anything we heard on land.",
  "How did you separate the different sounds?",
  "Two microphones went over the side, one close to shore and one further out.",
  "Listen closely and you can even hear the chain dragging across the sand.",
  "That little scrape at the end? Let's hear it again.",
];
const offsets = [0, 5, 11, 15, 21, 29, 35, 44, 52, 58];
const lines = script.map((text, i) => ({
  text,
  start: offsets[i] * 1000,
  end: offsets[i + 1] * 1000,
  speaker: [0, 2, 5, 8].includes(i) ? "Ivo Bell" : "Ana Ríos",
}));
const peaks = Array.from({ length: 128 }, (_, i) => 0.11 + 0.89 * Math.abs(Math.sin(i * 2.76) * Math.cos(i * 0.17)));

export default function RecordingSample() {
  const [query] = useSearchParams();
  const clip = query.get("clip")?.match(/^(\d+)-(\d+)$/);
  const initial = clip
    ? { start: Number(clip[1]), end: Number(clip[2]), title: query.get("title")?.slice(0, 200) || undefined }
    : lines[3];
  return (
    <RecordingEditor
      mode="clip"
      label="Cut an excerpt"
      subtitle="Tidal radio · Below the surface · 00:58"
      duration={58000}
      lines={lines}
      peaks={peaks}
      initial={initial}
      onSave={({ start, end, title }) => `?clip=${start}-${end}&title=${encodeURIComponent(title)}`}
    />
  );
}
