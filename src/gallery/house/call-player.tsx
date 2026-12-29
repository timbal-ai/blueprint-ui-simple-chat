import { CallPlayer } from "@/house/conversation/call-player";
import { useRecording } from "@/house/conversation/use-recording";
import { moments, speech } from "./talk-data";

export default function PlayerSample() {
  const audio = useRecording("/api/gallery/calls/np-482/recording");
  return <CallPlayer label="North Pier · Lena Vale" src={audio.src} loading={audio.state === "loading"} peaks={audio.peaks} lines={speech} moments={moments} download="north-pier-np-482.wav"
    className="mx-auto w-full max-w-3xl" />;
}
