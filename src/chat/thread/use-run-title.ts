import { useEffect, useState } from "react";
import { getRun, runTraceToMessages, type RunPreview } from "@timbal-ai/timbal-react";

import { firstLine } from "@/chat/thread/conversations";

/**
 * A conversation's root row carries no text, so its title (the first line of
 * its first message) is read from the root run's trace, one read per row, kept
 * for the session and run a few at a time so a long list does not open fifty
 * requests at once.
 */
const titles = new Map<string, string | null>();
const waiting: (() => void)[] = [];
let running = 0;
const MAX_AT_ONCE = 4;

function slot(): Promise<() => void> {
  return new Promise((resolve) => {
    const start = () => {
      running += 1;
      resolve(() => {
        running -= 1;
        waiting.shift()?.();
      });
    };
    if (running < MAX_AT_ONCE) start();
    else waiting.push(start);
  });
}

async function readTitle(id: string): Promise<string | null> {
  const release = await slot();
  try {
    const run = await getRun({ runId: id });
    const first = runTraceToMessages(run.trace, { runId: id }).find((message) => message.role === "user");
    const text = first?.content.find((part) => part.type === "text");
    return text && "text" in text && text.text.trim() ? firstLine(text.text) : null;
  } catch (reason) {
    console.error("[chat] could not read a conversation's title", id, reason);
    return null;
  } finally {
    release();
  }
}

/** The title of a conversation, or null while it is being read (or when the trace has none). */
export function useRunTitle(run: RunPreview, enabled = true): string | null {
  const id = String(run.id);
  const [title, setTitle] = useState<string | null>(titles.get(id) ?? null);

  useEffect(() => {
    if (!enabled) return;
    if (titles.has(id)) {
      setTitle(titles.get(id) ?? null);
      return;
    }
    let live = true;
    readTitle(id).then((found) => {
      titles.set(id, found);
      if (live) setTitle(found);
    });
    return () => {
      live = false;
    };
  }, [id, enabled]);

  return title;
}
