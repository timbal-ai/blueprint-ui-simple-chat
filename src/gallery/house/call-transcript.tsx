import { CallTranscript } from "@/house/conversation/call-transcript";
import { moments, speech } from "./talk-data";

export default function TranscriptSample() {
  return <CallTranscript label="North Pier · Lena Vale" className="mx-auto w-full max-w-2xl" lines={speech} moments={moments}
    summary="Two bikes on Friday’s early boat. She checks in at gate C before 07:50."
    src="/api/gallery/calls/np-482/recording" download="north-pier-np-482.wav" />;
}
