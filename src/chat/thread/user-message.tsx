import { useMemo } from "react";
import { useAuiState } from "@assistant-ui/react";
import { MessagePrimitive } from "@timbal-ai/timbal-react";

import { CallMark } from "@/chat/thread/call-mark";
import { Message } from "@/house/conversation/message";

/** What the person sent, with the files that went with it as chips above. */
export function UserMessage() {
  const text = useAuiState((state) =>
    state.message.parts
      .map((part) => (part.type === "text" ? part.text : ""))
      .join("\n")
      .trim(),
  );
  // A selector returns a primitive: the files travel as one string and are read back here.
  const files = useAuiState((state) => (state.message.attachments ?? []).map((file) => `${file.id}\n${file.name}`).join("\n\n"));
  const attachments = useMemo(
    () =>
      files
        ? files.split("\n\n").map((entry) => {
            const [id, name] = entry.split("\n");
            return { id, name };
          })
        : undefined,
    [files],
  );

  return (
    <MessagePrimitive.Root data-role="user" className="aui-user-message-root mx-auto w-full max-w-(--thread-max-width) px-2 py-3 in-[.aui-thread-root--panel]:px-1 in-[.aui-thread-root--panel]:py-2">
      <CallMark />
      <Message role="user" content={text} attachments={attachments} />
    </MessagePrimitive.Root>
  );
}
