import { describe, expect, test } from "bun:test";
import type { ChatMessage } from "@timbal-ai/timbal-react";

import { copilotStatus, readAnswer, statusFace, type AnswerReading, type StatusInput } from "@/house/agent/copilot-status";
import { words } from "@/house/locale";

type Part = ChatMessage["content"][number];

const user = (text: string): ChatMessage => ({ id: "u1", role: "user", content: [{ type: "text", text }] });
const answer = (...content: Part[]): ChatMessage => ({ id: "a1", role: "assistant", content });
const text = (value: string): Part => ({ type: "text", text: value });
const call = (toolName: string, result?: unknown): Part =>
  ({ type: "tool-call", toolCallId: `call_${toolName}`, toolName, argsText: "{}", ...(result === undefined ? null : { result }) }) as Part;

const YES_NO = { type: "question", prompt: "Book the van?", options: [{ id: "approve", label: "Approve" }, { id: "deny", label: "Deny" }] };
const CHOICE = { type: "question", prompt: "Which site?", options: [{ id: "a", label: "North" }, { id: "b", label: "South" }, { id: "c", label: "East" }] };

describe("readAnswer", () => {
  test("reads nothing until the assistant answers", () => {
    expect(readAnswer([])).toBeNull();
    expect(readAnswer([user("hello")])).toBeNull();
  });

  test("names the tool still waiting for its result, the last of them", () => {
    const reading = readAnswer([user("hello"), answer(call("lookup", { ok: true }), call("find_slots"))]);
    expect(reading).toMatchObject({ id: "a1", tool: "find_slots", writing: false, question: null, failed: false });
  });

  test("an answer that ends in text is writing; empty text is not", () => {
    expect(readAnswer([answer(call("lookup", {}), text("There are three"))])?.writing).toBe(true);
    expect(readAnswer([answer(text("  "))])?.writing).toBe(false);
  });

  test("a yes-or-no question is an approval, any other an answer", () => {
    expect(readAnswer([answer(call("book", YES_NO))])?.question).toBe("approval");
    expect(readAnswer([answer(call("choose", CHOICE))])?.question).toBe("answer");
    expect(readAnswer([answer(call("choose", JSON.stringify(CHOICE)))])?.question).toBe("answer");
  });

  test("a question the thread would not draw does not count", () => {
    expect(readAnswer([answer(call("choose", { type: "question", options: [] }))])?.question).toBeNull();
    expect(readAnswer([answer(call("table", { type: "table", rows: [] }))])?.question).toBeNull();
    expect(readAnswer([answer(text("```timbal-artifact\n" + JSON.stringify(YES_NO) + "\n```"))])?.question).toBeNull();
  });

  test("an answered question is not waiting: the person's reply is the last message", () => {
    expect(readAnswer([answer(call("book", YES_NO)), user("I approve request call_book")])).toBeNull();
  });

  test("reads the two failures the runtime writes", () => {
    expect(readAnswer([answer(text("**Error:** timeout"))])?.failed).toBe(true);
    expect(readAnswer([answer(text("Something went wrong."))])?.failed).toBe(true);
    expect(readAnswer([answer(text("There was an error reading the list, I will try again."))])?.failed).toBe(false);
  });
});

const reading = (over: Partial<AnswerReading> = {}): AnswerReading => ({ id: "a1", tool: null, writing: false, question: null, failed: false, ...over });
const input = (over: Partial<StatusInput> = {}): StatusInput => ({ open: false, running: false, answer: reading(), ranHere: "a1", seen: null, ...over });

describe("copilotStatus", () => {
  test("the open panel says it all itself", () => {
    expect(copilotStatus(input({ open: true, running: true }))).toEqual({ kind: "idle" });
    expect(copilotStatus(input({ open: true, answer: reading({ question: "approval" }) }))).toEqual({ kind: "idle" });
  });

  test("nothing to say before an answer", () => {
    expect(copilotStatus(input({ answer: null, running: true }))).toEqual({ kind: "idle" });
  });

  test("working carries the tool and whether it writes", () => {
    expect(copilotStatus(input({ running: true, answer: reading({ tool: "lookup" }) }))).toEqual({ kind: "working", tool: "lookup", writing: false });
    expect(copilotStatus(input({ running: true, answer: reading({ writing: true }) }))).toEqual({ kind: "working", tool: null, writing: true });
  });

  test("finished behind the closed panel is news until seen", () => {
    expect(copilotStatus(input())).toEqual({ kind: "done" });
    expect(copilotStatus(input({ seen: "a1" }))).toEqual({ kind: "idle" });
    expect(copilotStatus(input({ answer: reading({ failed: true }) }))).toEqual({ kind: "failed" });
    expect(copilotStatus(input({ answer: reading({ failed: true }), seen: "a1" }))).toEqual({ kind: "idle" });
  });

  test("an earlier answer, seen, does not hide the next", () => {
    expect(copilotStatus(input({ answer: reading({ id: "a2" }), ranHere: "a2", seen: "a1" }))).toEqual({ kind: "done" });
  });

  test("a conversation loaded from history is not news", () => {
    expect(copilotStatus(input({ ranHere: null }))).toEqual({ kind: "idle" });
    expect(copilotStatus(input({ ranHere: "a0", answer: reading({ question: "approval" }) }))).toEqual({ kind: "idle" });
  });

  test("a question waits until it is answered, seen or not", () => {
    expect(copilotStatus(input({ answer: reading({ question: "approval" }) }))).toEqual({ kind: "waiting", ask: "approval" });
    expect(copilotStatus(input({ answer: reading({ question: "answer" }), seen: "a1" }))).toEqual({ kind: "waiting", ask: "answer" });
  });
});

describe("statusFace", () => {
  const run = words.agent.run;

  test("idle draws nothing", () => {
    expect(statusFace({ kind: "idle" }, "Assistant")).toBeNull();
  });

  test("working says the tool, else writing, else working", () => {
    expect(statusFace({ kind: "working", tool: "find_free_slots", writing: true }, "Assistant")?.line).toBe("Find free slots…");
    expect(statusFace({ kind: "working", tool: null, writing: true }, "Assistant")?.line).toBe(run.writing);
    expect(statusFace({ kind: "working", tool: null, writing: false }, "Assistant")).toMatchObject({ line: run.working, tone: "info", progress: "partial", dismissable: false });
  });

  test("a question reads apart from a finished run, and cannot be put away", () => {
    const approval = statusFace({ kind: "waiting", ask: "approval" }, "Assistant");
    const done = statusFace({ kind: "done" }, "Assistant");
    expect(approval).toMatchObject({ line: run.approval, tone: "warning", progress: "none", dismissable: false, asks: true });
    expect(statusFace({ kind: "waiting", ask: "answer" }, "Assistant")?.line).toBe(run.answer);
    expect(done).toMatchObject({ line: run.done, tone: "success", progress: "complete", dismissable: true, asks: false });
    expect(approval?.tone).not.toBe(done?.tone);
  });

  test("failed has its own tone and word", () => {
    expect(statusFace({ kind: "failed" }, "Assistant")).toMatchObject({ line: run.failed, short: run.short.failed, tone: "danger", dismissable: true });
  });

  test("every state is heard in its own words, with the copilot's name", () => {
    const heard = [
      statusFace({ kind: "working", tool: null, writing: false }, "Assistant"),
      statusFace({ kind: "waiting", ask: "approval" }, "Assistant"),
      statusFace({ kind: "waiting", ask: "answer" }, "Assistant"),
      statusFace({ kind: "done" }, "Assistant"),
      statusFace({ kind: "failed" }, "Assistant"),
    ].map((face) => face?.heard);
    expect(new Set(heard).size).toBe(heard.length);
    for (const said of heard) expect(said).toContain("Assistant");
  });
});
