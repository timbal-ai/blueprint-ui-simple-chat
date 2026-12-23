import { words } from "@/house/locale";
import { toast } from "@/house/controls/toast";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/** What a stand-in route is handed. */
export interface StandInRequest {
  url: URL;
  /** The path's `:name` parts: `/api/orders/:id` gives `params.id`. */
  params: Record<string, string>;
  /** The body: parsed when it is JSON, a `FormData` as it is, otherwise its text. */
  body: unknown;
}

/**
 * One answer of the stand-in API. `answer` returns a `Response` (`reply`,
 * `eventStream`) or a value, sent as JSON with 200; `undefined` is a 204.
 */
export interface StandInRoute {
  method: Method;
  path: string;
  answer: (request: StandInRequest) => unknown;
}

export const route = (method: Method, path: string, answer: StandInRoute["answer"]): StandInRoute => ({ method, path, answer });

/** A JSON answer with its status: `reply(422, { error: "The name is taken" })`. */
export const reply = (status: number, body?: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

/** A server-sent event stream: `write` sends events (`send`) and waits between them (`pause`). */
export function eventStream(write: (send: (event: unknown) => void, pause: (ms: number) => Promise<void>) => Promise<void>): Response {
  const encoder = new TextEncoder();
  // A reader that stops (the person pressed stop) ends the writing too.
  let reading = true;
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: unknown) => {
        if (reading) controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };
      await write(send, (ms) => new Promise((done) => setTimeout(done, ms)));
      if (reading) controller.close();
    },
    cancel() {
      reading = false;
    },
  });
  return new Response(body, { headers: { "Content-Type": "text/event-stream" } });
}

/**
 * A list the stand-in serves and keeps changes to, for this page view: GET the
 * list, GET, PATCH, PUT and DELETE one by its `id`, POST a new one (it gets an
 * id when it has none). Enough for a screen's reads and writes before its API
 * exists.
 */
export function collection<T extends { id: string | number }>(path: string, rows: T[]): StandInRoute[] {
  let list = [...rows];
  const find = (id: string) => list.find((row) => String(row.id) === id);
  const missing = () => reply(404, { error: words.standIn.missing });
  return [
    route("GET", path, () => list),
    route("GET", `${path}/:id`, ({ params }) => find(params.id) ?? missing()),
    route("POST", path, ({ body }) => {
      const row = { id: crypto.randomUUID(), ...(body as object) } as T;
      list = [row, ...list];
      return reply(201, row);
    }),
    ...(["PATCH", "PUT"] as const).map((method) =>
      route(method, `${path}/:id`, ({ params, body }) => {
        const row = find(params.id);
        if (!row) return missing();
        const next = { ...(method === "PATCH" ? row : { id: row.id }), ...(body as object) } as T;
        list = list.map((item) => (item === row ? next : item));
        return next;
      }),
    ),
    route("DELETE", `${path}/:id`, ({ params }) => {
      const row = find(params.id);
      if (!row) return missing();
      list = list.filter((item) => item !== row);
      return undefined;
    }),
  ];
}

const pattern = (path: string) => {
  const names: string[] = [];
  const source = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/:(\w+)/g, (_, name: string) => {
    names.push(name);
    return "([^/]+)";
  });
  return { names, regex: new RegExp(`^${source}$`) };
};

async function readBody(request: Request): Promise<unknown> {
  if (request.method === "GET" || request.method === "HEAD") return undefined;
  const type = request.headers.get("Content-Type") ?? "";
  if (type.includes("multipart/form-data")) return request.formData();
  const text = await request.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** As `fetch` does: an aborted request ends the body being read, so Stop stops a streamed answer. */
function stoppable(answer: Response, signal: AbortSignal): Response {
  signal.throwIfAborted();
  if (!answer.body) return answer;
  const body = answer.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>(), { signal });
  return new Response(body, { status: answer.status, statusText: answer.statusText, headers: answer.headers });
}

/**
 * Answers this app's `/api` from the stand-in routes instead of the network,
 * in the browser, so every screen runs with no API (`config.data`). A screen's
 * code is the same in both modes: it reads with `useApiQuery` and writes with
 * `apiSend`. A path the stand-in does not know answers 404, as an API that
 * lacks it would. The first change of a page view says once that changes stay
 * in this tab.
 */
export function installStandIn(routes: StandInRoute[]) {
  const network = window.fetch.bind(window);
  const table = routes.map((entry) => ({ ...entry, ...pattern(entry.path) }));
  let told = false;

  window.fetch = async (input, init) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    if (url.origin !== window.location.origin || !url.pathname.startsWith("/api/")) return network(input, init);

    const method = request.method.toUpperCase();
    for (const entry of table) {
      const match = entry.method === method ? entry.regex.exec(url.pathname) : null;
      if (!match) continue;
      const params = Object.fromEntries(entry.names.map((name, index) => [name, decodeURIComponent(match[index + 1])]));
      const answer = await entry.answer({ url, params, body: await readBody(request) });
      if (method !== "GET" && !told) {
        told = true;
        toast(words.standIn.kept);
      }
      if (answer instanceof Response) return stoppable(answer, request.signal);
      return answer === undefined ? new Response(null, { status: 204 }) : reply(200, answer);
    }
    console.warn(`[stand-in] no answer for ${method} ${url.pathname}`);
    return reply(404, { error: words.standIn.missing });
  };
}
