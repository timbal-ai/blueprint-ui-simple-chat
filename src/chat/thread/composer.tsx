import { useContext } from "react";
import { useComposerRuntime, useThread, useThreadRuntime, type ComposerProps } from "@timbal-ai/timbal-react";

import { PromptBox } from "@/chat/prompt-box";
import { ThreadContext } from "@/chat/thread/thread-context";
import { VoiceBar } from "@/chat/voice/voice-bar";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { toast } from "@/house/controls/toast";

/**
 * The composer slot: `PromptInput` on the Timbal runtime. Sending
 * goes through the runtime's composer (so uploads, the conversation's parent
 * run and the stream are the runtime's), send turns into stop while the
 * answer streams, + picks files, and the mic starts a voice call with the
 * same agent, whose bar then sits above the input (`VoiceBar`). With
 * dictation (`dictate`), the mic takes words into the box and the call has a
 * glyph of its own.
 */
export function Composer({ placeholder = words.chat.placeholder, showAttachments = true, className }: ComposerProps) {
  const composer = useComposerRuntime();
  const thread = useThreadRuntime();
  const running = useThread((state) => state.isRunning);
  const { voice, dictate, mark, agentName, attachments } = useContext(ThreadContext);
  const inCall = voice !== undefined && voice.status !== "idle";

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
    <div className={cn("aui-composer-root relative flex w-full flex-col items-center gap-2", className)}>
      {voice ? <VoiceBar call={voice} agentName={agentName} /> : null}
      <PromptBox
        placeholder={placeholder}
        mark={mark}
        streaming={running}
        onSubmit={(text, _tools, files) => void send(text, files)}
        onStop={() => thread.cancelRun()}
        attach={showAttachments && attachments !== false}
        // During a call the mic has nothing more to start: the bar above has the controls.
        onVoice={voice ? (inCall ? () => undefined : voice.start) : undefined}
        dictate={dictate}
      />
    </div>
  );
}
