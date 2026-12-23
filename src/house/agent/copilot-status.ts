import { createContext, useContext } from "react";
import type { ChatMessage } from "@timbal-ai/timbal-react";

import { approvalOf } from "@/chat/thread/approval-answer";
import { checkedArtifact } from "@/chat/thread/artifact-shape";
import { toolLabel } from "@/chat/thread/tool-labels";
import { words } from "@/house/locale";
import type { Progress, Tone } from "@/house/state/define";

/**
 * What the copilot's way in (the pill, the phone's round button, the rail's
 * row) says about a run while the panel is closed. The panel itself shows the
 * thread, so with it open this is always `idle`.
 *
 * - `working`: a run is going. `tool` is the tool it is in now, by name;
 *   `writing` is true while the answer's text streams.
 * - `waiting`: the run ended on a question for the person (the thread's
 *   `question` artifact): an approval (yes and no) or another answer. It
 *   stays until the question is answered: it is still true.
 * - `done`, `failed`: a run that ended behind the closed panel, until the
 *   person opens the panel or puts the news away.
 */
export type CopilotStatus =
  | { kind: "idle" }
  | { kind: "working"; tool: string | null; writing: boolean }
  | { kind: "waiting"; ask: "approval" | "answer" }
  | { kind: "done" }
  | { kind: "failed" };

/** What the conversation's last answer says, read from the runtime's messages. */
export interface AnswerReading {
  id: string;
  /** The tool still waiting for its result, last of them; null when none is. */
  tool: string | null;
  /** The answer ends in text: while it runs, that text is streaming. */
  writing: boolean;
  /** The answer carries a question for the person. Being the last message, it is not answered yet. */
  question: "approval" | "answer" | null;
  /** The runtime wrote a failure into it (it has no flag for one, see `failedText`). */
  failed: boolean;
}

/**
 * How the runtime says a run failed, since it has no error field: an error the
 * agent sent is written into the answer as "**Error:** …", and a request that
 * failed before anything streamed leaves the one line "Something went wrong."
 * (`useTimbalStream`, `@timbal-ai/timbal-react` 4.2). A request that fails
 * after some of the answer has streamed leaves no mark at all.
 */
const RUNTIME_FAILURE = /^\s*(?:\*\*Error:\*\*|Something went wrong\.\s*$)/;
function failedText(text: string) {
  return RUNTIME_FAILURE.test(text);
}

/**
 * What a tool's result carries, read the way the runtime's
 * `parseArtifactFromToolResult` reads it (`@timbal-ai/timbal-react` 4.2.3): a
 * JSON object, or one written as text (Python's `True`, `None` and quotes
 * too), or the first text part of a list that holds one. Read here, not
 * imported, so this module stays pure; `checkedArtifact` then decides what
 * the thread would draw.
 */
function resultArtifact(result: unknown): unknown {
  if (result === undefined || result === null) return null;
  if (typeof result === "string") {
    const text = result.trim();
    if (!text.startsWith("{") && !text.startsWith("[")) return null;
    for (const candidate of [text, text.replace(/\bTrue\b/g, "true").replace(/\bFalse\b/g, "false").replace(/\bNone\b/g, "null").replace(/'/g, '"')]) {
      try {
        return resultArtifact(JSON.parse(candidate));
      } catch {
        continue;
      }
    }
    return null;
  }
  if (Array.isArray(result)) {
    for (const item of result) {
      const text = typeof item === "object" && item !== null && "text" in item ? (item as { text: unknown }).text : null;
      const found = typeof text === "string" ? resultArtifact(text) : null;
      if (found) return found;
    }
    return null;
  }
  if (typeof result === "object") {
    const part = result as { type?: unknown; text?: unknown; thinking?: unknown };
    if (part.type === "text" && typeof part.text === "string") return resultArtifact(part.text);
    if (part.type === "thinking" && typeof part.thinking === "string") return resultArtifact(part.thinking);
    return result;
  }
  return null;
}

/** The last answer of the conversation, or null when the last message is not one. */
export function readAnswer(messages: readonly ChatMessage[]): AnswerReading | null {
  const last = messages.at(-1);
  if (!last || last.role !== "assistant") return null;
  let tool: string | null = null;
  let question: AnswerReading["question"] = null;
  let failed = false;
  for (const part of last.content) {
    if (part.type === "text") {
      if (failedText(part.text)) failed = true;
      continue;
    }
    if (part.type !== "tool-call") continue;
    if (part.result === undefined) {
      tool = part.toolName;
      continue;
    }
    // The same reading the thread draws with: only a question it would draw as one counts.
    const artifact = resultArtifact(part.result);
    const checked = artifact ? checkedArtifact(artifact) : null;
    if (checked?.type === "question") question = approvalOf(checked) ? "approval" : "answer";
  }
  const tail = last.content.at(-1);
  return { id: last.id, tool, writing: tail?.type === "text" && tail.text.trim() !== "", question, failed };
}

export interface StatusInput {
  /** The panel is showing (docked, full, or a phone's sheet). */
  open: boolean;
  /** The runtime's `isRunning`. */
  running: boolean;
  answer: AnswerReading | null;
  /** The last answer that streamed in this page view. One loaded from an earlier conversation never ran here. */
  ranHere: string | null;
  /** The last answer the person has seen settled in the panel, or put away from the pill. */
  seen: string | null;
}

const IDLE: CopilotStatus = { kind: "idle" };

/** What the way in shows. Pure: the runtime's state and the two marks above decide it. */
export function copilotStatus({ open, running, answer, ranHere, seen }: StatusInput): CopilotStatus {
  if (open || !answer) return IDLE;
  if (running) return { kind: "working", tool: answer.tool, writing: answer.writing };
  if (answer.id !== ranHere) return IDLE;
  if (answer.question) return { kind: "waiting", ask: answer.question };
  if (answer.id === seen) return IDLE;
  return answer.failed ? { kind: "failed" } : { kind: "done" };
}

/** How a state is drawn: the line, the rail's word, what is heard, and the mark the house's state badges use. */
export interface StatusFace {
  line: string;
  short: string;
  heard: string;
  tone: Extract<Tone, "info" | "warning" | "success" | "danger">;
  progress: Progress;
  /** It is news, and can be put away; a question still waiting cannot. */
  dismissable: boolean;
  /** It waits for the person: drawn as the state's badge, the strongest the way in says anything. */
  asks: boolean;
}

/** `name` is the copilot's (`config.copilot.name`): a screen reader hears who is working. */
export function statusFace(status: CopilotStatus, name: string): StatusFace | null {
  const run = words.agent.run;
  switch (status.kind) {
    case "idle":
      return null;
    case "working": {
      const line = status.tool ? `${toolLabel(status.tool)}…` : status.writing ? run.writing : run.working;
      return { line, short: run.short.working, heard: run.heard.working(name), tone: "info", progress: "partial", dismissable: false, asks: false };
    }
    case "waiting":
      return { line: run[status.ask], short: run.short.waiting, heard: run.heard[status.ask](name), tone: "warning", progress: "none", dismissable: false, asks: true };
    case "done":
      return { line: run.done, short: run.short.done, heard: run.heard.done(name), tone: "success", progress: "complete", dismissable: true, asks: false };
    case "failed":
      return { line: run.failed, short: run.short.failed, heard: run.heard.failed(name), tone: "danger", progress: "none", dismissable: true, asks: false };
  }
}

export interface CopilotStatusValue {
  status: CopilotStatus;
  /** Put a finished or failed run away without opening the panel. */
  dismiss: () => void;
}

const IDLE_VALUE: CopilotStatusValue = { status: IDLE, dismiss: () => {} };

export const CopilotStatusContext = createContext<CopilotStatusValue>(IDLE_VALUE);

/** The run behind the closed panel, for the pill, the phone's button and the rail's row; idle outside the copilot. */
export function useCopilotStatus(): CopilotStatusValue {
  return useContext(CopilotStatusContext);
}
