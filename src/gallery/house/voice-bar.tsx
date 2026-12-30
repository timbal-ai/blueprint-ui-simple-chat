import { VoiceBar } from "@/chat/voice/voice-bar";

import { CALL_SAMPLES, FAILED_SAMPLES, VOICE_AGENT, type VoiceSample } from "./voice-bar-states";

/** What each state is on the left, the call at the width it has at the foot of the thread. On a phone the caption sits over it. */
function Samples({ label, samples }: { label: string; samples: VoiceSample[] }) {
  return (
    <section aria-label={label} className="flex flex-col gap-4">
      {samples.map((sample) => (
        <figure key={sample.id} className="flex min-w-0 flex-col gap-2 @3xl/page:flex-row @3xl/page:items-center @3xl/page:gap-6">
          <figcaption className="text-xs text-ink-tertiary @3xl/page:w-60 @3xl/page:shrink-0">{sample.caption}</figcaption>
          <div className="min-w-0 max-w-xl flex-1">
            <VoiceBar call={sample.call} agentName={VOICE_AGENT} />
          </div>
        </figure>
      ))}
    </section>
  );
}

/**
 * The copilot's call in every state, from call states written by hand
 * (`voice-bar-states.ts`): no session, no microphone, buttons that do
 * nothing. In the copilot the SDK's session feeds it.
 */
export default function VoiceBarSample() {
  return (
    <div className="flex flex-col gap-8">
      <Samples label="On a call" samples={CALL_SAMPLES} />
      <Samples label="A call that failed" samples={FAILED_SAMPLES} />
    </div>
  );
}
