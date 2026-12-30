import { expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { approvalAnswer, approvalGiven } from "@/chat/thread/approval-answer";
import { isConversation } from "@/chat/thread/conversations";
import { canSend, submitsDraft } from "@/house/conversation/draft";
import { labels } from "@/house/conversation/labels";
import { Message } from "@/house/conversation/message";
import { PromptInput } from "@/house/conversation/prompt-input";
import { ThinkingState } from "@/house/conversation/thinking-state";
import { ToolCall } from "@/house/conversation/tool-call";
import { en } from "@/house/locale/en";
import { es } from "@/house/locale/es";
import { words } from "@/house/locale";

test("conversation labels use the dedicated locale entries, including the first second", () => {
  expect(labels).toBe(words.chat);
  expect(en.chat).toMatchObject({
    change: "Change", ownAnswer: "Type your own answer…", input: "Input", output: "Output", running: "Running", success: "Success",
  });
  expect(es.chat).toMatchObject({
    change: "Cambiar", ownAnswer: "Escribe tu respuesta…", input: "Entrada", output: "Salida", running: "En curso", success: "Éxito",
  });
  expect(en.chat.thought(1)).toBe("Thought for 1s");
  expect(render(<ThinkingState state="done" />)).toContain(words.chat.thought(1));
  expect(render(<ThinkingState state="thinking" />)).toContain(">1s<");
});

test("Enter sends, Shift+Enter inserts a newline, committing an IME does neither", () => {
  const key = { isComposing: false, keyCode: 13 };
  expect(submitsDraft("Enter", false, key)).toBe(true);
  expect(submitsDraft("Enter", true, key)).toBe(false);
  expect(submitsDraft("Enter", false, { ...key, isComposing: true })).toBe(false);
  expect(submitsDraft("Enter", false, { ...key, keyCode: 229 })).toBe(false);
});

test("an attachment alone can send, but while streaming only stop is available", () => {
  const file = new File(["notes"], "file.txt", { type: "text/plain" });
  expect(canSend("  ", [], false)).toBe(false);
  expect(canSend("", [file], false)).toBe(true);
  expect(canSend("message", [file], true)).toBe(false);
  const active = render(<PromptInput streaming onStop={() => { throw new Error("No action on render"); }} />);
  expect(active).toContain(`aria-label="${labels.stop}"`);
  expect(active).not.toContain('type="submit"');
  expect(render(<PromptInput attach={false} />)).not.toContain('type="file"');
});

test("all detailed tool states label their disclosure and keep output inert", () => {
  for (const [status, title] of [["running", labels.running], ["error", words.chat.failed], ["success", labels.success]] as const) {
    const markup = render(<ToolCall status={status} title="Inspect" tool="inspect" input="<b>input</b>" output="<i>output</i>" />);
    expect(markup).toContain(title);
    expect(markup).toContain('aria-expanded="false"');
    expect(markup).toContain("&lt;b&gt;input&lt;/b&gt;");
    expect(markup).toContain("&lt;i&gt;output&lt;/i&gt;");
  }
  expect(render(<Message role="user" content="<strong>Hi</strong>" />)).toContain("&lt;strong&gt;Hi&lt;/strong&gt;");
});

test("approval responses keep their exact language and request id", () => {
  expect(en.chat.approved("call_17")).toBe("I approve request call_17.");
  expect(en.chat.denied("call_17")).toBe("I deny request call_17.");
  expect(es.chat.approved("call_17")).toBe("Apruebo la solicitud call_17.");
  expect(es.chat.denied("call_17")).toBe("Deniego la solicitud call_17.");
  expect(approvalGiven(approvalAnswer.approved("call_17"), "call_18")).toBeNull();
  expect(approvalGiven(approvalAnswer.denied("call_17"), "call_17")).toBe("denied");
});

test("a step says how it ended: done, failed and stopped are not the ring of one still to come", () => {
  const step = (state: "pending" | "done" | "failed" | "stopped") =>
    render(<ThinkingState state="done" label="1 step" steps={[{ label: "Reading records", meta: "SELECT * FROM alerts", state }]} />);
  expect(step("pending")).toContain("conversation-pending");
  for (const state of ["done", "failed", "stopped"] as const) expect(step(state)).not.toContain("conversation-pending");
});

test("what the agent does is set a size under what it says", () => {
  const steps = render(<ThinkingState state="done" text={["Checked"]} />);
  expect(steps).toContain("text-body");
  expect(steps).not.toContain("text-heading");
  expect(render(<Message role="user" content="Hi" />)).toContain("text-sm");
});

test("the history knows the open conversation by either of its ids", () => {
  const run = { id: "9001", idempotency_key: "0abc" };
  expect(isConversation(run, "9001")).toBe(true);
  expect(isConversation(run, "0abc")).toBe(true);
  expect(isConversation(run, "9002")).toBe(false);
  expect(isConversation(run, null)).toBe(false);
  expect(isConversation({ id: "9001" }, null)).toBe(false);
});
