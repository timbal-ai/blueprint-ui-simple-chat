import { CallTranscript } from "@/house/conversation/call-transcript";
import { AudioPlayer } from "@/stacks/ui/audio-player";
import { speech } from "./talk-data";

export default function TranscriptSample() {
  return <CallTranscript label="North Pier · Lena Vale" className="mx-auto w-full max-w-xl" lines={speech}
    player={props => <AudioPlayer {...props} layout="compact" duration={25} className="max-w-none!" />} />;
}
