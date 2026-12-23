import { words } from "@/house/locale";
import { eventStream, reply, route, type StandInRequest } from "@/house/stand-in/stand-in";

/**
 * The agent, without one: the workforce list, past conversations, uploads and
 * a streamed answer in Timbal's wire format. The prompt picks what the answer
 * shows: "approve" or "refund" an approval, "which" or "report" a question
 * with options, "numbers" a chart, a table and JSON, "fail" an error, "slow" a
 * long tool; anything else thinks, runs tools and draws a chart.
 */

const AGENT = { id: "assistant", name: "Assistant", type: "agent", description: "Answers questions about the workspace" };

const HOUR = 3_600_000;

interface Run {
  id: string;
  group_id: string;
  parent_id: string | null;
  created_at: string;
  status: string;
  duration_ms: number;
  workforce: { id: string; name: string };
  input: { prompt: string };
  trace: unknown[];
  said: string;
}

/** A turn of a conversation, with the trace the runtime rebuilds the messages from. */
function turn(id: string, ago: number, user: string, assistant: string, parent?: Run): Run {
  const at = Date.now() - ago;
  return {
    id,
    group_id: parent?.group_id ?? id,
    parent_id: parent?.id ?? null,
    created_at: new Date(at).toISOString(),
    status: "success",
    duration_ms: 3200,
    workforce: { id: AGENT.id, name: AGENT.name },
    input: { prompt: user },
    said: assistant,
    trace: [
      { call_id: `${id}-root`, parent_call_id: null, path: "agent", start_time: at, input: { prompt: user } },
      {
        call_id: `${id}-llm`,
        parent_call_id: `${id}-root`,
        path: "agent.llm",
        start_time: at + 50,
        metadata: { type: "llm" },
        input: { messages: [{ role: "user", content: user }] },
        output: { content: [{ type: "text", text: assistant }] },
      },
    ],
  };
}

const first = turn("c-101", 2 * HOUR, "Summarize this week's requests", "**42 requests** this week, 9 still open.\n\n- Access: 14\n- Billing: 11\n- Ideas: 17\n\nThe median first reply took 38 minutes.");
const runs: Run[] = [
  first,
  turn("c-102", 2 * HOUR - 300_000, "Which of the open ones are oldest?", "Three are older than five days: 4812 (sign-in loop), 4790 (blank invoice PDF) and 4771 (export timeout).", first),
  turn("c-201", 26 * HOUR, "Draft a reply to the refund request", "Hello,\n\nThanks for writing. The refund for the March invoice is on its way and lands in 3 to 5 business days.\n\nBest regards"),
  turn("c-301", 3 * 24 * HOUR, "What can you do?", "I answer questions about the workspace, draft replies, summarise queues and look records up."),
];

/** A run as the list sends it: without its trace. */
const preview = (run: Run) => ({
  id: run.id,
  group_id: run.group_id,
  parent_id: run.parent_id,
  created_at: run.created_at,
  status: run.status,
  duration_ms: run.duration_ms,
  workforce: run.workforce,
  input: run.input,
});

function listRuns(params: URLSearchParams) {
  let rows = runs;
  const group = params.get("group_id");
  if (group) rows = rows.filter((run) => run.group_id === group);
  if (params.get("roots") === "true") rows = rows.filter((run) => run.parent_id === null);
  const newest = (params.get("sort_order") ?? "desc") === "desc";
  rows = [...rows].sort((a, b) => (newest ? 1 : -1) * (Date.parse(b.created_at) - Date.parse(a.created_at)));
  return { runs: rows.map(preview), next_page_token: null };
}

/** What the person asked: a string, or content parts when it carries files. */
function promptOf(body: unknown): { prompt: string; parent: string | null } {
  const { prompt, context } = (body ?? {}) as { prompt?: unknown; context?: { parent_id?: unknown } | null };
  const parent = context?.parent_id;
  const text =
    typeof prompt === "string"
      ? prompt
      : Array.isArray(prompt)
        ? prompt.map((part) => (typeof part === "string" ? part : ((part as { text?: string })?.text ?? ""))).join(" ")
        : "";
  // The copilot closes each question with the screen it was asked from; the words before it are the person's.
  return { prompt: text.replace(/\n\n\[[^\]\n]*\]\s*$/, ""), parent: typeof parent === "string" ? parent : null };
}

type Send = (event: unknown) => void;
type Pause = (ms: number) => Promise<void>;

function answer(prompt: string, run: Run) {
  return eventStream(async (send, pause) => {
    send({ type: "START", run_id: run.id, path: "agent" });
    await pause(200);
    run.said = await script(prompt, send, pause);
  });
}

/** Reasoning: a `thinking` item opens the block, `thinking_delta`s continue it. */
async function think(send: Send, pause: Pause, text: string) {
  for (const [index, chunk] of (text.match(/.{1,28}/gs) ?? []).entries()) {
    send({ type: "DELTA", path: "agent.llm", item: index === 0 ? { type: "thinking", thinking: chunk } : { type: "thinking_delta", thinking_delta: chunk } });
    await pause(45);
  }
  await pause(250);
}

/** A tool call and, `hold` ms later, its result. */
async function tool(send: Send, pause: Pause, id: string, name: string, input: unknown, result: unknown, hold = 500) {
  send({ type: "DELTA", path: "agent.llm", item: { type: "tool_use", id, name, input } });
  await pause(hold);
  send({ type: "OUTPUT", path: "agent.llm", output: { content: [{ type: "tool_result", tool_use_id: id, content: JSON.stringify(result) }] } });
  await pause(200);
}

/** The answer, streamed: a `text` item opens it with the first chunk, `text_delta`s continue it. */
async function speak(send: Send, pause: Pause, text: string) {
  for (const [index, chunk] of (text.match(/.{1,24}/gs) ?? []).entries()) {
    send({ type: "DELTA", path: "agent.llm", item: index === 0 ? { type: "text", id: "text-0", text: chunk } : { type: "text_delta", id: "text-0", text_delta: chunk } });
    await pause(40);
  }
  send({ type: "OUTPUT", path: "agent", output: { content: [{ type: "text", text }] }, status: { code: "success" } });
  return text;
}

async function script(prompt: string, send: Send, pause: Pause): Promise<string> {
  const answered = prompt.trim().toLowerCase();
  // The fixed words an approval is answered with (`words.chat`), tied to the request this script makes.
  const verdict = [words.chat.approved, words.chat.denied].findIndex((say) => say("a2").toLowerCase() === answered);
  if (verdict === 0) {
    await tool(send, pause, "r1", "issue_refund", { invoice: "INV-2041", amount: 1280 }, { refund: "RF-7731", status: "sent" }, 1200);
    return speak(send, pause, "Done. Refund **RF-7731** for $1,280.00 is on its way; it lands in 3 to 5 business days.");
  }
  if (verdict === 1) return speak(send, pause, "Understood. Nothing was sent, and the request has a note saying why.");
  if (["this week", "this month", "this quarter"].includes(answered)) return speak(send, pause, `Got it: ${answered}. **42 requests**, 9 still open, a median first reply of 38 minutes.`);

  if (/refund|approv/i.test(prompt)) {
    await think(send, pause, "The customer asks for a refund on the March invoice. A refund this size needs a person to sign off, so I will look the invoice up and ask first.");
    await tool(send, pause, "a1", "find_invoice", { month: "March" }, { invoice: "INV-2041", amount: 1280, status: "paid" }, 900);
    await tool(send, pause, "a2", "request_approval", { action: "refund", invoice: "INV-2041" }, {
      type: "question",
      overline: "Assistant wants to",
      title: "Refund invoice INV-2041",
      prompt: "Send $1,280.00 back to the card ending 4242.",
      details: [
        { label: "Invoice", value: "INV-2041", mono: true },
        { label: "Amount", value: "$1,280.00" },
        { label: "Reason", value: "Charged twice in March" },
      ],
      risk: "high",
      warning: "A refund cannot be taken back once it is sent.",
      options: [
        { id: "approve", label: "Approve" },
        { id: "deny", label: "Deny" },
      ],
    });
    return speak(send, pause, "I found the duplicate charge on **INV-2041**. I need your approval before I send the refund.");
  }

  if (/report|which/i.test(prompt)) {
    await think(send, pause, "There are three ways to read this. Asking is cheaper than guessing.");
    await tool(send, pause, "q1", "ask_user", { about: "report period" }, {
      type: "question",
      prompt: "Which period should the report cover?",
      options: [
        { id: "week", label: "This week", description: "Monday to today" },
        { id: "month", label: "This month", description: "So far" },
        { id: "quarter", label: "This quarter", description: "To date" },
      ],
    }, 400);
    return speak(send, pause, "One question before I start.");
  }

  if (/numbers|figures|revenue/i.test(prompt)) {
    await think(send, pause, "They want the quarter in numbers: revenue by month against last year, the split by plan, the accounts behind it and the raw export.");
    await tool(send, pause, "f1", "revenue_by_month", { quarter: "Q4" }, {
      type: "chart",
      chartType: "line",
      title: "Revenue by month",
      description: "This year against last, $K",
      unit: "$K",
      xKey: "month",
      series: [
        { dataKey: "this_year", label: "This year" },
        { dataKey: "last_year", label: "Last year" },
      ],
      data: [
        { month: "Jul", this_year: 212, last_year: 180 },
        { month: "Aug", this_year: 198, last_year: 176 },
        { month: "Sep", this_year: 241, last_year: 190 },
        { month: "Oct", this_year: 256, last_year: 205 },
        { month: "Nov", this_year: 270, last_year: 214 },
        { month: "Dec", this_year: 294, last_year: 221 },
      ],
    }, 700);
    await tool(send, pause, "f2", "revenue_by_plan", { quarter: "Q4" }, {
      type: "chart",
      chartType: "donut",
      title: "Revenue by plan",
      description: "Q4, $K",
      unit: "$K",
      xKey: "plan",
      dataKey: "revenue",
      data: [
        { plan: "Enterprise", revenue: 412 },
        { plan: "Team", revenue: 268 },
        { plan: "Starter", revenue: 140 },
      ],
    });
    await tool(send, pause, "f3", "top_accounts", { quarter: "Q4", limit: 4 }, {
      type: "table",
      title: "Top accounts",
      columns: [
        { key: "account", label: "Account" },
        { key: "plan", label: "Plan" },
        { key: "seats", label: "Seats" },
        { key: "revenue", label: "Revenue, $K" },
      ],
      rows: [
        { account: "Fernbrook", plan: "Enterprise", seats: 240, revenue: 96.4 },
        { account: "Quillon", plan: "Enterprise", seats: 180, revenue: 81.2 },
        { account: "Tarn & Vale", plan: "Team", seats: 64, revenue: 38.9 },
        { account: "Osk Works", plan: "Starter", seats: 12, revenue: 6.1 },
      ],
    });
    await tool(send, pause, "f4", "export_summary", { quarter: "Q4" }, {
      type: "json",
      title: "Export",
      data: { quarter: "Q4", currency: "USD", revenue: 820000, growth: 0.27, plans: { enterprise: 412000, team: 268000, starter: 140000 } },
    }, 400);
    return speak(send, pause, "Q4 closed at **$820K**, up 27% on last year. Enterprise is half of it, and December was the strongest month.");
  }

  await think(send, pause, "The question is about this week's orders. I will check the notes first, then the records, and draw the days.");
  for (const [id, query] of [
    ["k1", "order volume"],
    ["k2", "late orders"],
    ["k3", "key points"],
  ]) {
    await tool(send, pause, id, "knowledge_base_query", { query }, { hits: 3, query }, 280);
  }
  await tool(send, pause, "t1", "lookup_orders", { period: "this week" }, { orders: 312, late: 7 }, /slow/i.test(prompt) ? 6000 : 2200);
  await tool(send, pause, "t2", "make_chart", { metric: "orders" }, {
    type: "chart",
    chartType: "bar",
    title: "Orders this week",
    description: "Per day",
    xKey: "day",
    dataKey: "orders",
    data: [
      { day: "Mon", orders: 58 },
      { day: "Tue", orders: 64 },
      { day: "Wed", orders: 51 },
      { day: "Thu", orders: 72 },
      { day: "Fri", orders: 67 },
    ],
  }, 600);
  return speak(send, pause, "**312 orders** this week, 7 of them late.\n\n- Thursday was the busiest day\n- The late ones share one carrier\n\nThe chart above has the days.");
}

const stream = ({ body }: StandInRequest) => {
  const { prompt, parent } = promptOf(body);
  if (/fail/i.test(prompt)) return reply(500, { error: "The agent failed on purpose (the prompt says “fail”)." });
  const before = parent ? runs.find((run) => run.id === parent) : undefined;
  const run = turn(`run-${Date.now()}`, 0, prompt, "", before);
  runs.push(run);
  return answer(prompt, run);
};

/** The 1×1 picture an uploaded image comes back as, so its tile draws. */
const PIXEL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

export const AGENT_ROUTES = [
  route("GET", "/api/workforce", () => [AGENT]),
  // What the copilot reads to offer attachments and earlier chats (`useCopilotCapabilities`).
  route("GET", "/api/api-spec/json", () => ({ paths: { "/files/upload": { post: {} }, "/runs": { get: {} } } })),
  route("POST", "/api/files/upload", ({ body }) => {
    const file = body instanceof FormData ? body.get("file") : null;
    const name = file instanceof File ? file.name : "file";
    return { url: /\.(png|jpe?g|gif|webp)$/i.test(name) ? PIXEL : `https://files.example.com/${encodeURIComponent(name)}` };
  }),
  route("GET", "/api/runs", ({ url }) => listRuns(url.searchParams)),
  route("GET", "/api/runs/:id", ({ params }) => {
    const run = runs.find((item) => item.id === params.id);
    if (!run) return reply(404, { error: "No such run" });
    const { said, ...rest } = run;
    return { ...rest, trace: [rest.trace[0], { ...(rest.trace[1] as object), output: { content: [{ type: "text", text: said }] } }] };
  }),
  route("POST", "/api/workforce/:id/stream", stream),
];
