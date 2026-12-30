import type { ArtifactRegistry, ThreadComponents } from "@timbal-ai/timbal-react";

import { GuardedChart, GuardedJson, GuardedQuestion, GuardedTable } from "@/chat/thread/artifact-guard";
import { AssistantMessage } from "@/chat/thread/assistant-message";
import { Composer } from "@/chat/thread/composer";
import { ScrollToBottom } from "@/chat/thread/scroll-to-bottom";
import { UserMessage } from "@/chat/thread/user-message";
import { Welcome } from "@/chat/thread/welcome";

/** The assistant recommends no questions, neither to start nor after an answer: the person asks. */
const NoSuggestions = () => null;

/**
 * Every part of the runtime's `Thread` this app draws itself, with the base
 * components: the welcome, the composer (`PromptInput`
 * or the call in its place), the person's bubble (`Message`), and an answer with
 * its reasoning, the tools it used (`ThinkingState`, `ToolCall`) and its text
 * (`markdown.tsx`). The runtime keeps what it is there for: the stream, the
 * conversation, uploads.
 */
export const chatComponents: ThreadComponents = { Welcome, Composer, Suggestions: NoSuggestions, ScrollToBottom, AssistantMessage, UserMessage };

/**
 * Everything a tool may put in the thread for the reader, and nothing else.
 * The thread passes this registry with `override`, so the runtime's own
 * renderers are not registered: `question` is the human-in-the-loop channel
 * (an approval or a clarifying question, answered in the thread); a chart, a
 * table and a JSON payload are the base's own pieces. The runtime draws a type
 * with no renderer with `json`, so any other (`html` and `ui` included) is
 * shown as its data: never as markup, never in a frame.
 */
export const chatArtifactRenderers: ArtifactRegistry = {
  question: GuardedQuestion,
  chart: GuardedChart,
  table: GuardedTable,
  json: GuardedJson,
};
