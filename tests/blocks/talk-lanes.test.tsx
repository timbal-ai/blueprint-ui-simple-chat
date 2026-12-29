import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { VoiceCallState } from "@/chat/voice/use-voice-call";
import { AgentCallView } from "@/house/agent/agent-call";
import { CallPanel } from "@/house/conversation/call-panel";
import { CallPlayer } from "@/house/conversation/call-player";
import { lanePath, lanesOf, saidUntil, turnPath } from "@/house/conversation/talk-lanes";
import { words } from "@/house/locale";
import { spokenWav } from "@/house/stand-in/recording";

const said = [
  { seconds: 0, speaker: "Noa", text: "Pier office, how can I help?" },
  { seconds: 4, speaker: "Lena", text: "Two bikes on the early boat." },
  { seconds: 8, speaker: "Noa", text: "Gate C." },
];
const on = (bars: number[]) => bars.map((bar) => (bar ? 1 : 0)).join("");

test("each voice keeps to its lane, and a bar that reaches into a line is that line's", () => {
  const lanes = lanesOf(said, 12, 12, Array.from({ length: 12 }, () => 0.5));
  expect(lanes.map((lane) => lane.speaker)).toEqual(["Noa", "Lena"]);
  expect(lanes.map((lane) => on(lane.bars))).toEqual(["111000011111", "000111100000"].map((bars) => bars));
  // Exactly one voice a bar: nothing is lost between two turns.
  expect(lanes[0].bars.every((bar, index) => Boolean(bar) !== Boolean(lanes[1].bars[index]))).toBe(true);
});

test("without the audio a turn lasts what its words take, never into the next one", () => {
  expect(saidUntil(said, 0, 12)).toBe(2);
  expect(saidUntil([{ ...said[0], text: "x".repeat(400) }, said[1]], 0, 12)).toBe(4);
  expect(saidUntil(said, 2, 8.5)).toBe(8.5);
  const lanes = lanesOf(said, 12, 24);
  expect(lanes[1].bars.filter(Boolean).length).toBeLessThan(8);
  expect(turnPath([0, 1, 1, 1, 0, 1], 20, 10).match(/M/g)).toHaveLength(2);
  expect(turnPath([0, 0], 20, 10)).toBe("");
});

test("a recording with no conversation is one voice, and the loudest of a bar is kept", () => {
  const [lane, ...rest] = lanesOf([], 10, 2, [0.1, 0.9, 0.2, 0.3]);
  expect(rest).toHaveLength(0);
  expect(lane.bars).toEqual([0.9, 0.3]);
  expect(lanesOf([], 10, 0, [1])[0].bars).toEqual([]);
  expect(lanePath([0, 1], 20).match(/M/g)).toHaveLength(2);
});

test("the player waits for its audio and can be driven from the keyboard", () => {
  const waiting = renderToStaticMarkup(<CallPlayer label="Call" loading lines={said} />);
  expect(waiting).toContain('aria-busy="true"');
  expect(waiting).toContain('aria-disabled="true"');
  const ready = renderToStaticMarkup(<CallPlayer label="Call" src="blob:1" lines={said} moments={[{ id: "m", seconds: 4, label: "Bikes", open: true }]} download="call.mp3" />);
  expect(ready).toContain('role="slider"');
  expect(ready).toContain('tabindex="0"');
  expect(ready).toContain('data-open="true"');
  expect(ready).toContain(words.parts.talk.transcript.download);
});

test("a followed call draws its turns only when it knows when they were said", () => {
  const lines = said.map((line, index) => ({ id: String(index), ...line }));
  expect(renderToStaticMarkup(<CallPanel name="Lena" elapsedMs={9000} lines={lines} />)).toContain("talk-track");
  expect(renderToStaticMarkup(<CallPanel name="Lena" elapsedMs={9000} lines={lines.map(({ id, speaker, text }) => ({ id, speaker, text }))} />)).not.toContain("talk-track");
  expect(renderToStaticMarkup(<CallPanel bare name="Lena" elapsedMs={9000} lines={lines} />)).not.toContain("<header");
});

const nothing = () => undefined;
const call = (patch: Partial<VoiceCallState>): VoiceCallState => ({ status: "ready", error: null, mode: "listening", muted: false, audioBlocked: false, turns: [], startedAt: 1, start: nothing, end: nothing, toggleMute: nothing, resumeAudio: nothing, dismissError: nothing, level: () => 0, ...patch });

test("an agent is one line until it is called, says why it could not be, and then shows both voices", () => {
  const view = (patch: Partial<VoiceCallState>) => renderToStaticMarkup(<AgentCallView name="Front desk" call={call(patch)} />);
  expect(view({ status: "idle" })).toContain(words.chat.startCall);
  expect(view({ status: "error", error: { kind: "unavailable", detail: "404" } })).toContain(words.chat.callErrors.unavailable);
  const live = view({ turns: [{ id: 1, role: "user", text: "Is there room on Friday?", final: true }] });
  expect(live).toContain("live-lanes");
  expect(live).toContain(words.chat.you);
  expect(live).toContain("Is there room on Friday?");
  // Until both sides are up there is nothing to mute, only a call to give up on.
  expect(view({ status: "connecting", startedAt: null })).not.toContain(words.parts.talk.call.mute);
});

test("the stand-in recording lasts what it says and is silent where nobody speaks", () => {
  const view = new DataView(spokenWav(said, 12));
  expect(view.byteLength).toBe(44 + 12 * 8000 * 2);
  const loud = (from: number, to: number) => {
    let most = 0;
    for (let i = from * 8000; i < to * 8000; i++) most = Math.max(most, Math.abs(view.getInt16(44 + i * 2, true)));
    return most;
  };
  expect(loud(0, 2)).toBeGreaterThan(1000);
  expect(loud(3, 4)).toBe(0);
});
