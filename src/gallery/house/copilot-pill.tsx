import { config } from "@/app/config";
import { PromptBox } from "@/chat/prompt-box";
import { PillCall, RailCall } from "@/house/agent/copilot-call";
import { PillCapsule, PillRound, PillStatus, RailStatus } from "@/house/agent/copilot-pill-face";
import { statusFace } from "@/house/agent/copilot-status";
import { MessageSquare, PanelRight } from "@/house/icons";
import { words } from "@/house/locale";
import { ToolRow } from "@/shell/app-sidebar";
import { RAIL_ROW_ICON } from "@/shell/rail-state";
import { IconButton } from "@/stacks/ui/icon-button";

import { PILL_SAMPLES, type PillSample } from "./copilot-pill-data";
import { CALL_SAMPLES, FAILED_SAMPLES, type VoiceSample } from "./voice-bar-states";

const noop = () => undefined;
const NAME = config.copilot?.name ?? "Assistant";

/** One state on its three faces: the pill, the phone's round button, and the rail's row on the rail's ground. */
function Sample({ sample }: { sample: PillSample }) {
  const face = statusFace(sample.status, NAME);
  const working = sample.status.kind === "working";
  return (
    <figure data-sample={sample.id} className="flex min-w-0 flex-col gap-3 border-b border-hairline pb-4 @3xl/page:flex-row @3xl/page:items-center @3xl/page:gap-6">
      <figcaption className="text-xs text-ink-tertiary @3xl/page:w-48 @3xl/page:shrink-0">{sample.caption}</figcaption>
      <div data-face="pill" className="min-w-0">
        <PillCapsule>
          {face ? (
            <PillStatus face={face} name={NAME} working={working} onOpen={noop} onDismiss={noop} />
          ) : (
            <div inert className="contents">
              <MessageSquare className="mr-2.5 size-4 shrink-0 text-ink-secondary" />
              <PromptBox variant="pill" aria-label={words.agent.askLabel(NAME)} placeholder={words.agent.askLabel(NAME)} attach={false} className="min-w-0 flex-1" />
              <span aria-hidden className="mx-1.5 h-5 w-px shrink-0 bg-hairline" />
              <IconButton variant="ghost" size="sm" className="mr-1.5" aria-label={words.agent.openLabel(NAME)}>
                <PanelRight />
              </IconButton>
            </div>
          )}
        </PillCapsule>
      </div>
      <div className="flex items-center gap-6">
        <div data-face="round">
          <PillRound face={face} name={NAME} working={working} onOpen={noop} />
        </div>
        <div data-face="rail" className="w-56 rounded-xl bg-sidebar p-2">
          <ToolRow
            label={NAME}
            keys="⌘J"
            icon={<MessageSquare className={RAIL_ROW_ICON} />}
            status={face ? <RailStatus face={face} working={working} /> : undefined}
            pressed={false}
            onClick={noop}
          />
        </div>
      </div>
    </figure>
  );
}

/** A voice call behind the closed panel, on the two faces that carry it. */
function CallSample({ sample }: { sample: VoiceSample }) {
  return (
    <figure data-sample={`call-${sample.id}`} className="flex min-w-0 flex-col gap-3 border-b border-hairline pb-4 @3xl/page:flex-row @3xl/page:items-center @3xl/page:gap-6">
      <figcaption className="text-xs text-ink-tertiary @3xl/page:w-48 @3xl/page:shrink-0">{sample.caption}</figcaption>
      <div data-face="pill" className="@container/pill min-w-0 flex-1">
        <PillCapsule call className="max-w-full">
          <PillCall call={sample.call} name={NAME} onOpen={noop} />
        </PillCapsule>
      </div>
      {sample.call.status === "error" ? null : (
        <div data-face="rail" className="w-56 rounded-xl bg-sidebar p-2">
          <ToolRow label={NAME} keys="⌘J" icon={<MessageSquare className={RAIL_ROW_ICON} />} status={<RailCall call={sample.call} name={NAME} />} pressed={false} onClick={noop} />
        </div>
      )}
    </figure>
  );
}

/**
 * The copilot's way in while a run or a voice call is behind the closed panel, in every state,
 * drawn from states written by hand (`copilot-pill-data.ts`): no runtime and
 * no run, and buttons that do nothing. In the app `useCopilotStatus` feeds the
 * same pieces from the runtime. Working, the line shimmers (still under
 * reduced motion); a question waiting is the state's badge; news has its X.
 * A call keeps its mute and its hang up, and the halo follows the voice.
 */
export default function CopilotPillSample() {
  return (
    <div className="flex flex-col gap-8">
      <section aria-label="States" className="flex flex-col gap-4">
        {PILL_SAMPLES.map((sample) => (
          <Sample key={sample.id} sample={sample} />
        ))}
      </section>
      <section aria-label="On a voice call" className="flex flex-col gap-4">
        {[...CALL_SAMPLES, ...FAILED_SAMPLES].map((sample) => (
          <CallSample key={sample.id} sample={sample} />
        ))}
      </section>
    </div>
  );
}
