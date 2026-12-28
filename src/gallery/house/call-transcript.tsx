import { CallTranscript } from "@/house/conversation/call-transcript";
import { AudioPlayer } from "@/stacks/ui/audio-player";
import { moments, speech } from "./talk-data";

export default function TranscriptSample() {
  return <CallTranscript label="North Pier · Lena Vale" className="mx-auto w-full max-w-2xl" lines={speech} moments={moments}
    summary="Two bikes on Friday’s early boat. She checks in at gate C before 07:50."
    player={props => <AudioPlayer {...props} layout="compact" duration={41} className="max-w-none!" />} />;
}
