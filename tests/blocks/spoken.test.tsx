import { expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import type { ChatMessage } from "@timbal-ai/timbal-react";

import { isSpoken, withSpoken } from "@/chat/voice/spoken";
import type { VoiceCallState, VoiceTurn } from "@/chat/voice/use-voice-call";
import { VoiceBar } from "@/chat/voice/voice-bar";
import { words } from "@/house/locale";

const say = words.chat;
const typed: ChatMessage[] = [
  { id: "m1", role: "user", content: [{ type: "text", text: "Orders this week?" }] },
  { id: "m2", role: "assistant", content: [{ type: "text", text: "312" }], runId: "run-1" },
];
const asked: VoiceTurn = { id: 1, role: "user", text: "And last", final: false };
const texts = (messages: ChatMessage[]) => messages.map(({ content: [part] }) => (part.type === "text" ? part.text : ""));

test("what is said joins the conversation, and is rewritten where it stands while it is said", () => {
  const first = withSpoken(typed, [asked]);
  expect(texts(first)).toEqual(["Orders this week?", "312", "And last"]);
  const whole = withSpoken(first, [{ ...asked, text: "And last week?", final: true }, { id: 2, role: "agent", text: "298", final: true, runId: "run-2" }]);
  expect(texts(whole)).toEqual(["Orders this week?", "312", "And last week?", "298"]);
  expect(whole.map(({ id }) => isSpoken(id))).toEqual([false, false, true, true]);
  // The next typed message carries on from the last answer with a run: the call's.
  expect(whole.at(-1)).toMatchObject({ role: "assistant", runId: "run-2" });
});

test("a turn's run arrives after its words, a greeting has none, and silence is no message", () => {
  const greeting: VoiceTurn = { id: 3, role: "agent", text: "Hello", final: true };
  const said = withSpoken([], [greeting, { id: 4, role: "user", text: "  ", final: false }]);
  expect(texts(said)).toEqual(["Hello"]);
  expect(said[0].runId).toBeUndefined();
  expect(withSpoken(said, [{ ...greeting, runId: "run-3" }])[0].runId).toBe("run-3");
});

test("with nothing new the same list comes back, so the thread is not loaded again", () => {
  const said = withSpoken(typed, [asked]);
  expect(withSpoken(said, [asked])).toBe(said);
  expect(withSpoken(typed, [])).toBe(typed);
});

test("turns that fell off the call's own list stay in the thread", () => {
  const said = withSpoken([], [asked, { id: 2, role: "agent", text: "298", final: true }]);
  expect(texts(withSpoken(said, [{ id: 3, role: "user", text: "Thanks", final: true }]))).toEqual(["And last", "298", "Thanks"]);
});

const noop = () => undefined;
const call = (patch: Partial<VoiceCallState> = {}): VoiceCallState => ({
  status: "ready", error: null, mode: "listening", muted: false, audioBlocked: false, turns: [asked], startedAt: Date.now() - 83_000,
  start: noop, end: noop, toggleMute: noop, resumeAudio: noop, dismissError: noop, level: () => 0, ...patch,
});

test("the call draws a lane a voice, whose turn it is and its time, and leaves the words to the thread", () => {
  const html = render(<VoiceBar call={call()} agentName="Support" />);
  for (const text of [say.you, "Support", say.listening, "1:23", say.end]) expect(html).toContain(text);
  expect(html).toContain('data-slot="live-lanes"');
  expect(html).not.toContain(asked.text);
  expect(render(<VoiceBar call={call({ mode: "speaking" })} agentName="Support" />)).toContain('data-speaking="true">Support');
});

test("until somebody answers it is cancelled, not ended, and a failure is a row of its own", () => {
  const ringing = render(<VoiceBar call={call({ status: "connecting", startedAt: null })} />);
  expect(ringing).toContain(say.cancel);
  expect(ringing).not.toContain(`aria-label="${say.muteMic}"`);
  const failed = render(<VoiceBar call={call({ status: "error", error: { kind: "mic", detail: "" }, startedAt: null })} />);
  expect(failed).toContain('role="alert"');
  expect(failed).not.toContain("live-lanes");
  expect(render(<VoiceBar call={call({ status: "idle" })} />)).toBe("");
});
