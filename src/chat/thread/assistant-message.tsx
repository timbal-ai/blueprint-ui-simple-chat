import { useContext, useMemo, type PropsWithChildren } from "react";
import { ErrorPrimitive, useAuiState, type ToolCallMessagePartProps } from "@assistant-ui/react";
import { ActionBarPrimitive, ArtifactView, MessagePrimitive, parseArtifactFromToolResult, useToolRunning } from "@timbal-ai/timbal-react";

import { ArtifactCallContext } from "@/chat/thread/approval-answer";
import { CallMark } from "@/chat/thread/call-mark";
import { MarkdownText } from "@/chat/thread/markdown";
import { toolLabel } from "@/chat/thread/tool-labels";
import { ThreadContext } from "@/chat/thread/thread-context";
import { Refresh } from "@/house/icons";
import { ErrorBoundary } from "@/house/layout/error-boundary";
import { words as say } from "@/house/locale";
import { AlertBanner } from "@/stacks/ui/alert-banner";
import { CopyButton } from "@/stacks/ui/copy-button";
import { IconButton } from "@/stacks/ui/icon-button";
import { ThinkingState } from "@/house/conversation/thinking-state";
import { ToolCall } from "@/house/conversation/tool-call";
import { Tooltip } from "@/stacks/ui/tooltip";

function pretty(value: unknown): string | undefined {
  if (value === undefined || value === null || value === "" || value === "{}") return undefined;
  if (typeof value === "string") {
    try {
      return JSON.stringify(JSON.parse(value), null, 2);
    } catch {
      return value;
    }
  }
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

/** What a tool was asked: the first thing it was given that reads as text. The row cuts it to its one line. */
function hintOf(args: unknown) {
  if (!args || typeof args !== "object") return "";
  const first = Object.values(args).find((value) => typeof value === "string" && value.trim());
  return typeof first === "string" ? first.trim().replace(/\s+/g, " ").slice(0, 240) : "";
}

/**
 * How a message's parts are drawn. Declared once, outside the component: the
 * runtime memoises on these identities.
 */
const PARTS = {
  Text: MarkdownText,
  Reasoning,
  Empty: Working,
  // `Override` draws every tool call, so none falls back to the runtime's own row.
  tools: { Override: ToolStep },
  ToolGroup,
} as const;

/**
 * An answer from the agent, as it streams: its reasoning as
 * `ThinkingState`, the tools it uses as one quiet line per run (or a
 * `ToolCall` card each, `toolCalls="detail"`), what a tool made for the
 * reader (a chart, a table, a question, an approval) drawn in place, the text
 * as markdown, and copy and retry under it once it is done. An answer that
 * cannot be drawn says so in its place; the rest of the thread stays.
 */
export function AssistantMessage() {
  return (
    <MessagePrimitive.Root data-role="assistant" className="aui-assistant-message-root relative mx-auto w-full max-w-(--thread-max-width) py-3 in-[.aui-thread-root--panel]:py-2">
      <CallMark />
      <div className="aui-assistant-message-content flex flex-col gap-2 px-2 wrap-break-word text-ink in-[.aui-thread-root--panel]:px-1">
        <ErrorBoundary
          name="answer"
          fallback={(retry) => <AlertBanner variant="danger" title={say.chat.answerFailed} action={{ label: say.layout.retry, onClick: retry }} />}
        >
          <MessagePrimitive.Parts components={PARTS} />
        </ErrorBoundary>
        <MessagePrimitive.Error>
          <ErrorPrimitive.Root>
            <AlertBanner variant="danger" title={say.chat.interrupted}>
              <ErrorPrimitive.Message />
            </AlertBanner>
          </ErrorPrimitive.Root>
        </MessagePrimitive.Error>
      </div>
      <Actions />
    </MessagePrimitive.Root>
  );
}

/** Copy and retry, once the answer is whole. On a call the thread is what is being said, and nothing in it is asked again. */
function Actions() {
  const text = useAuiState((state) =>
    state.message.parts
      .map((part) => (part.type === "text" ? part.text : ""))
      .join("")
      .trim(),
  );
  return (
    <ActionBarPrimitive.Root hideWhenRunning autohide="never" className="mt-1 ml-1 flex items-center gap-0.5 in-[.aui-thread-root--panel]:ml-0 in-[.thread-on-call]:hidden">
      {text ? <CopyButton value={text} size="sm" aria-label={say.chat.copyAnswer} /> : null}
      <Tooltip content={say.chat.retry} placement="bottom">
        <ActionBarPrimitive.Reload asChild>
          <IconButton variant="ghost" size="xs" aria-label={say.chat.retry}>
            <Refresh />
          </IconButton>
        </ActionBarPrimitive.Reload>
      </Tooltip>
    </ActionBarPrimitive.Root>
  );
}

/** The agent's reasoning: "Thinking…" with a live timer, settling into "Thought for Ns" with the text one click away. */
function Reasoning({ text, status }: { text: string; status: { type: string } }) {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  return <ThinkingState state={status.type === "running" ? "thinking" : "done"} text={paragraphs} />;
}

/**
 * What stands where the first part will be while the agent has nothing to
 * show yet. After a run of tools the line above already says what happened,
 * so nothing is added under it.
 */
function Working({ status }: { status: { type: string } }) {
  const afterTools = useAuiState((state) => state.message.parts.at(-1)?.type === "tool-call");
  if (status.type !== "running" || afterTools) return null;
  return <ThinkingState state="thinking" />;
}

/**
 * A run of tool calls. By default it is one line: what is running now, then
 * "Used 4 tools" with each step one click away. What a tool made for the
 * reader still shows under it, in its place.
 */
function ToolGroup({ startIndex, endIndex, children }: PropsWithChildren<{ startIndex: number; endIndex: number }>) {
  const { toolCalls = "summary" } = useContext(ThreadContext);
  if (toolCalls === "detail") return <div className="my-1 flex min-w-0 flex-col gap-1.5">{children}</div>;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <ToolSummary startIndex={startIndex} endIndex={endIndex} />
      {children}
    </div>
  );
}

type StepState = "pending" | "done" | "failed" | "stopped";

function ToolSummary({ startIndex, endIndex }: { startIndex: number; endIndex: number }) {
  const live = useAuiState((state) => state.message.status?.type === "running");
  // A stream may close without a tool's result in it: once the answer is whole its steps are done, and cut short they are not.
  const unanswered = useAuiState((state): StepState => (state.message.status?.type === "running" ? "pending" : state.message.status?.type === "incomplete" ? "stopped" : "done"));
  // One string, so the selector's result is stable between renders.
  const encoded = useAuiState((state) =>
    state.message.parts
      .slice(startIndex, endIndex + 1)
      .map((part) => {
        if (part.type !== "tool-call") return "";
        const artifact = part.result === undefined ? null : parseArtifactFromToolResult(part.result);
        // What a tool made for the reader is on the page as itself: it is not a step to list.
        if (artifact) return "";
        const state: StepState = part.isError ? "failed" : part.result === undefined ? unanswered : "done";
        return [toolLabel(part.toolName), hintOf(part.args), state].join("\t");
      })
      .filter(Boolean)
      .join("\n"),
  );
  const steps = useMemo(
    () =>
      encoded
        ? encoded.split("\n").map((line) => {
            const [label, hint, state] = line.split("\t");
            return { label, hint, state: state as StepState };
          })
        : [],
    [encoded],
  );
  if (steps.length === 0) return null;

  const active = live ? steps.find((step) => step.state === "pending") : undefined;
  return (
    <ThinkingState
      state={active ? "searching" : "done"}
      label={active ? `${active.label}…` : steps.length === 1 ? steps[0].label : say.chat.steps(steps.length)}
      steps={steps.map((step) => ({ label: step.label, meta: step.state === "failed" ? say.chat.failed : step.hint || undefined, state: step.state }))}
    />
  );
}

/**
 * One tool call. What a tool made for the reader is drawn through the
 * thread's registry (`slots.ts`): a chart, a table, a question, an approval,
 * and any other kind as its data. Anything else is a step of the run's
 * summary line, or, with `toolCalls="detail"`, `ToolCall`: its
 * name, spinning until it is done, and what went in and came back one click
 * away.
 */
function ToolStep(props: ToolCallMessagePartProps) {
  const { toolCalls = "summary" } = useContext(ThreadContext);
  const running = useToolRunning({ status: props.status, result: props.result });
  const artifact = running ? null : parseArtifactFromToolResult(props.result);
  if (artifact) {
    return (
      <ArtifactCallContext.Provider value={props.toolCallId}>
        <ArtifactView artifact={artifact} />
      </ArtifactCallContext.Provider>
    );
  }
  if (toolCalls === "summary") return null;

  const failed = Boolean(props.isError) || (props.status?.type === "incomplete" && props.status.reason !== "cancelled");
  return (
    <ToolCall
      title={toolLabel(props.toolName)}
      status={failed ? "error" : running ? "running" : "success"}
      tool={props.toolName}
      input={pretty(props.argsText)}
      output={pretty(props.result)}
      className="max-w-none!"
    />
  );
}
