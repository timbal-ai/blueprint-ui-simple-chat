import { useContext, useEffect, useRef } from "react";
import { useComposerRuntime, useThread, useThreadRuntime, type ComposerProps } from "@timbal-ai/timbal-react";

import { PromptBox } from "@/chat/prompt-box";
import { ThreadContext } from "@/chat/thread/thread-context";
import { onLine } from "@/chat/voice/call-status";
import { VoiceBar } from "@/chat/voice/voice-bar";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { toast } from "@/house/controls/toast";

/**
 * The composer slot: `PromptInput` on the Timbal runtime. Sending
 * goes through the runtime's composer (so uploads, the conversation's parent
 * run and the stream are the runtime's), send turns into stop while the
 * answer streams, + picks files, and the mic starts a voice call with the
 * same agent, which takes the input's place for as long as it lasts
 * (`VoiceBar`): the agent on the line hears, and would not read what is typed
 * beside it. A draft waits under it. With dictation (`dictate`), the mic takes
 * words into the box and the call has a glyph of its own.
 */
export function Composer({ placeholder = words.chat.placeholder, showAttachments = true, className }: ComposerProps) {
  const composer = useComposerRuntime();
  const thread = useThreadRuntime();
  const running = useThread((state) => state.isRunning);
  const { voice, dictate, mark, agentName, attachments } = useContext(ThreadContext);
  const calling = onLine(voice);

  // The control that was pressed goes with its card: the one that comes in takes the focus, without raising a phone's keyboard.
  const root = useRef<HTMLDivElement>(null);
  const wasCalling = useRef(calling);
  useEffect(() => {
    if (wasCalling.current === calling) return;
    wasCalling.current = calling;
    const held = document.activeElement;
    if (held && held !== document.body && !root.current?.contains(held)) return;
    if (!calling && window.matchMedia("(pointer: coarse)").matches) return;
    root.current?.querySelector<HTMLElement>(calling ? '[data-slot="voice-call"]' : "textarea")?.focus({ preventScroll: true });
  }, [calling]);

  const send = async (text: string, files: File[]) => {
    try {
      for (const file of files) await composer.addAttachment(file);
    } catch (reason) {
      console.error("[chat] attachment failed", reason);
      toast.error(words.chat.attachFailed);
      return;
    }
    composer.setText(text);
    composer.send();
  };

  return (
    <div ref={root} className={cn("aui-composer-root relative flex w-full flex-col items-center gap-2", className)}>
      {voice ? <VoiceBar call={voice} agentName={agentName} /> : null}
      <div hidden={calling} className="w-full">
        <PromptBox
          placeholder={placeholder}
          mark={mark}
          streaming={running}
          onSubmit={(text, _tools, files) => void send(text, files)}
          onStop={() => thread.cancelRun()}
          attach={showAttachments && attachments !== false}
          onVoice={voice?.start}
          dictate={dictate}
        />
      </div>
    </div>
  );
}
