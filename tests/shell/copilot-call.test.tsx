import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { config } from "@/app/config";
import { callFailure, callHeard, callStatusText, inCall } from "@/chat/voice/call-status";
import type { VoiceCallState } from "@/chat/voice/use-voice-call";
import { CopilotPill } from "@/house/agent/copilot-pill";
import { CopilotContext, CopilotVoiceContext, type CopilotValue } from "@/house/agent/copilot-state";
import { words } from "@/house/locale";

const say = words.chat;
const noop = () => undefined;
const NAME = "Assistant";

const call = (patch: Partial<VoiceCallState> = {}): VoiceCallState => ({
  status: "ready",
  error: null,
  mode: "listening",
  muted: false,
  audioBlocked: false,
  turns: [],
  startedAt: Date.now() - 83_000,
  start: noop,
  end: noop,
  toggleMute: noop,
  resumeAudio: noop,
  dismissError: noop,
  level: () => 0,
  ...patch,
});
const failed = (kind: "mic" | "unavailable") => call({ status: "error", error: { kind, detail: "" }, startedAt: null });

const copilot: CopilotValue = {
  agent: { id: "a1", loading: false, error: null, retry: noop },
  open: false,
  layout: "docked",
  setOpen: noop,
  toggle: noop,
  setLayout: noop,
  ask: noop,
  conversationId: null,
  openConversation: noop,
  adoptConversation: noop,
};

const pill = (voice: VoiceCallState | null, { open = false, shown = !open } = {}) =>
  render(
    <CopilotContext.Provider value={{ ...copilot, open }}>
      <CopilotVoiceContext.Provider value={voice}>
        <CopilotPill copilot={{ ...config.copilot!, name: NAME }} shown={shown} />
      </CopilotVoiceContext.Provider>
    </CopilotContext.Provider>,
  );
const wrapper = (html: string) => /<div[^>]*data-slot="copilot-pill"[^>]*>/.exec(html)?.[0] ?? "";

describe("a voice call behind the closed panel", () => {
  test("the pill carries it, with its words, its time, mute and hang up", () => {
    const html = pill(call({ mode: "speaking", turns: [{ id: 1, role: "agent", text: "It arrives on Thursday", final: false }] }));
    expect(wrapper(html)).toContain('data-shown=""');
    for (const text of [say.speaking, "It arrives on Thursday", "1:23", `aria-label="${say.muteMic}"`, `aria-label="${say.end}"`]) expect(html).toContain(text);
  });

  test("it stays in sight where the page has no pill, and gives way to the open panel", () => {
    expect(wrapper(pill(call(), { shown: false }))).toMatch(/data-shown="".*data-raised=""/);
    expect(wrapper(pill(call(), { open: true }))).not.toContain('data-shown=""');
    expect(wrapper(pill(null, { shown: false }))).not.toContain('data-shown=""');
  });

  test("one still being set up can be cancelled, and has nothing to mute", () => {
    const html = pill(call({ status: "connecting", startedAt: null }));
    expect(html).toContain(`aria-label="${say.cancel}"`);
    expect(html).not.toContain(`aria-label="${say.muteMic}"`);
  });

  test("a failed one says why, and retries only where that can help", () => {
    expect(pill(failed("mic"))).toContain(say.tryAgain);
    expect(pill(failed("unavailable"))).not.toContain(say.tryAgain);
    expect(callFailure(failed("mic"))).toMatchObject({ line: say.callErrors.mic, retry: true });
  });

  test("with no call the pill is the field", () => {
    expect(pill(null)).not.toContain("copilot-call");
    expect(pill(call({ status: "idle", startedAt: null }))).not.toContain('data-slot="copilot-call"');
  });
});

describe("what is said of a call", () => {
  test("idle is no call; a failure still is", () => {
    expect(inCall(null)).toBe(false);
    expect(inCall(call({ status: "idle" }))).toBe(false);
    expect(inCall(failed("mic"))).toBe(true);
  });

  test("what stops the call comes before whose turn it is", () => {
    expect(callStatusText(call({ audioBlocked: true, muted: true }))).toBe(say.audioBlocked);
    expect(callStatusText(call({ muted: true, mode: "speaking" }))).toBe(say.muted);
    expect(callStatusText(call())).toBe(say.ready);
  });

  test("a screen reader hears that the call is on, not every turn", () => {
    expect(callHeard(call({ mode: "speaking" }), NAME)).toBe(callHeard(call({ mode: "thinking" }), NAME));
    expect(callHeard(call({ muted: true }), NAME)).toBe(say.muted);
    expect(callHeard(failed("mic"), NAME)).toContain(say.callErrors.mic);
  });
});
