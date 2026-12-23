import { useEffect, useRef } from "react";
import { useComposerRuntime, useThreadRuntime } from "@timbal-ai/timbal-react";

import { words } from "@/house/locale";
import { toast } from "@/house/controls/toast";

/**
 * Sends one message as the thread opens: what the person typed somewhere else
 * (the home's prompt box, a button on a record, the copilot's pill) before
 * landing on the chat. With files, it goes through the composer, as a message
 * typed in the thread does, so the runtime uploads them. It sends once, also
 * under React's double mount in development.
 */
export function FirstMessage({ text, files, onSent }: { text: string; files?: File[]; onSent?: () => void }) {
  const runtime = useThreadRuntime();
  const composer = useComposerRuntime();
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    if (!files?.length) {
      runtime.append({ role: "user", content: [{ type: "text", text }] });
      onSent?.();
      return;
    }
    void (async () => {
      try {
        for (const file of files) await composer.addAttachment(file);
        composer.setText(text);
        composer.send();
      } catch (reason) {
        console.error("[chat] attachment failed", reason);
        toast.error(words.chat.attachFailed);
      }
      onSent?.();
    })();
    // Once, when the thread opens: a later render with the same text must not send it again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
