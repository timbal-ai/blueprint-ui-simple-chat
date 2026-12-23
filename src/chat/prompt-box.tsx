import { useEffect, useRef } from "react";

import { useRecorder } from "@/chat/dictation/use-recorder";
import { FILE_ACCEPT, fileProblem } from "@/chat/file-limits";
import type { Transcribe } from "@/house/config";
import { PromptInput, type PromptInputProps } from "@/house/conversation/prompt-input";
import { MessageSquare } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { toast } from "@/house/controls/toast";

export interface PromptBoxProps extends Pick<PromptInputProps, "placeholder" | "streaming" | "onSubmit" | "onStop" | "onTextChange" | "onFilesChange" | "aria-label"> {
  /** What the call glyph starts. Leave it out where there is no voice call. */
  onVoice?: () => void;
  /**
   * Speech to text. The mic records, and what was said lands in the box as
   * text to read and edit: nothing is sent. With `onVoice` too, the call
   * moves to a glyph of its own beside the mic.
   */
  dictate?: Transcribe;
  /** False where the message takes no files: the attach button goes. */
  attach?: boolean;
  /**
   * `card` is the composer's own box. `pill` is one row inside whatever
   * capsule holds it (the shell's copilot pill): no card of its own, the text
   * first, then attach, mic, and send once there is something to send.
   */
  variant?: "card" | "pill";
  /**
   * The assistant's mark at the left of the card's row of controls, which then
   * keeps attach, mic and send together at the right (the thread's composer).
   */
  mark?: boolean;
  className?: string;
}

// The pill: the box gives up its card (the capsule around it is the card), its
// two rows (text, then the toolbar) become one, and a button with nothing to do
// is not drawn. The textarea keeps its auto-growing height, so a long message
// grows the pill upwards instead of scrolling inside one line, and attached
// files sit in a row of their own above the text.
const PILL = [
  "p-0! rounded-none! bg-transparent! shadow-none! grid! grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-1 [&>ul]:col-span-full",
  "[&>div:has([data-slot=prompt-send])]:contents",
  "[&_textarea]:py-2.5 [&_textarea]:text-(length:--copilot-pill-text)! [&_textarea]:placeholder:text-ink-tertiary",
  "[&_[data-slot=prompt-send]:disabled]:hidden",
  "[&_[data-slot=prompt-attach]]:bg-transparent! [&_[data-slot=prompt-attach]]:shadow-none! [&_[data-slot=prompt-attach]]:after:hidden",
].join(" ");

// The thread's card: 14px type, and room above the row of controls for the placeholder and the lines a message grows into.
const PROMPT_CARD = "prompt-card [&_textarea]:min-h-13 [&_textarea]:text-sm! [&_textarea]:placeholder:text-ink-tertiary";

/**
 * Text, files, a mic and send / stop.
 *
 * Files are the input's own: the + picker, drag and drop onto the box and
 * paste, each a chip with its name, size and a remove button, held here until
 * the message is sent (choosing one uploads nothing). What this adds is the
 * limits (`chat/file-limits.ts`): the picker offers only the types the upload
 * takes, and a file of another type, too big or one too many is said in a
 * toast as it is added; while it stands Send does nothing.
 *
 * Dictation is the input's own recording view (the timer, cancel, Escape),
 * with the microphone opened under it (`useRecorder`) and the recording handed
 * to `dictate` when the mic is pressed again.
 *
 * It only draws the box. The thread's composer (`chat/thread/composer.tsx`)
 * wires it to the runtime; a page that starts a conversation from somewhere
 * else passes `onSubmit` and navigates to `/chat` with the text.
 */
export function PromptBox({ onVoice, dictate, attach = true, streaming = false, variant = "card", mark = false, onFilesChange, className, ...props }: PromptBoxProps) {
  const problem = useRef<string | null>(null);
  const recorder = useRecorder();
  const heard = useRef<AbortController | null>(null);
  useEffect(() => () => heard.current?.abort(), []);

  const watchFiles = (files: File[]) => {
    const next = fileProblem(files);
    if (next && next !== problem.current) toast.error(next);
    problem.current = next;
    onFilesChange?.(files);
  };
  const validate = () => {
    if (problem.current) toast.error(problem.current);
    return !problem.current;
  };
  const startRecording = async () => {
    const open = await recorder.start();
    if (open === false) toast.error(words.agent.micBlocked);
    return open;
  };
  const transcribe = dictate
    ? async () => {
        const audio = await recorder.stop();
        if (!audio) return "";
        const request = (heard.current = new AbortController());
        try {
          return await dictate(audio, request.signal);
        } catch (reason) {
          if (request.signal.aborted) return "";
          console.error("[chat] dictation failed", reason);
          toast.error(words.agent.dictationFailed);
          return "";
        }
      }
    : undefined;

  const card = variant === "card";
  return (
    <div className={card ? "relative w-full" : "contents"}>
      <PromptInput
        aria-label={words.chat.message}
        {...props}
        streaming={streaming}
        attach={attach}
        validate={validate}
        onFilesChange={watchFiles}
        accept={FILE_ACCEPT}
        onVoice={onVoice}
        startRecording={startRecording}
        cancelRecording={recorder.cancel}
        transcribe={transcribe}
        className={cn(
          "w-full",
          variant === "pill" && PILL,
          card && mark && PROMPT_CARD,
          className,
        )}
      />
      {card && mark ? (
        <span aria-hidden className="pointer-events-none absolute bottom-4 left-3 grid size-6 place-items-center text-ink">
          <MessageSquare />
        </span>
      ) : null}
    </div>
  );
}
