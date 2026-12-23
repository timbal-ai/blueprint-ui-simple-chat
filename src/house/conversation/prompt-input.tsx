import { useLayoutEffect, useRef, useState } from "react";

import { clock } from "@/house/format";
import { ArrowUp, Check, FileLines, Mic, Phone, Plus, Square, X } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { IconButton } from "@/stacks/ui/icon-button";
import { Tooltip } from "@/stacks/ui/tooltip";
import { canSend, fileSize, submitsDraft } from "./draft";
import { labels } from "./labels";
import { recordingEnvelope } from "./signals";
import { useElapsed } from "./use-elapsed";
import "./conversation.css";

export interface PromptInputProps {
  placeholder?: string;
  "aria-label"?: string;
  className?: string;
  streaming?: boolean;
  onSubmit?: (text: string, tools: never[], files: File[]) => void;
  onStop?: () => void;
  onTextChange?: (text: string) => void;
  onFilesChange?: (files: File[]) => void;
  accept?: string;
  attach?: boolean;
  onVoice?: () => void;
  startRecording?: () => Promise<boolean | null>;
  cancelRecording?: () => void;
  transcribe?: () => Promise<string>;
  validate?: () => boolean;
}

function RecordingTimer() {
  const elapsed = useElapsed(true);
  return <span role="timer" className="min-w-9 text-body leading-normal tabular-nums">{clock(elapsed).replace(/^0/, "")}</span>;
}

function Recording({ cancel }: { cancel: () => void }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span aria-hidden className="size-2 shrink-0 rounded-full bg-danger motion-safe:animate-pulse" />
      <RecordingTimer />
      <span aria-hidden className="conversation-wave ml-auto flex min-w-0 justify-end overflow-hidden">
        <span className="shrink-0 overflow-hidden">
          <span className="flex items-center gap-0.75">
            {recordingEnvelope.map((height, i) => (
              <span key={i} className="w-0.75 rounded-full bg-ink-secondary" style={{ height }} />
            ))}
          </span>
        </span>
      </span>
      <IconButton size="xs" className="size-6!" data-slot="prompt-cancel-recording" aria-label={labels.cancelRecording} onClick={cancel}><X /></IconButton>
    </div>
  );
}

/** Files stay local until a submit gesture. The runtime, not this field, owns uploads. */
export function PromptInput({
  placeholder, streaming = false, onSubmit, onStop, onTextChange, onFilesChange, accept, attach = true,
  onVoice, startRecording, cancelRecording, transcribe, validate, className, "aria-label": label,
}: PromptInputProps) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [mode, setMode] = useState<"typing" | "opening" | "recording" | "transcribing">("typing");
  const [dragging, setDragging] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const recording = mode === "recording" || mode === "opening";
  const ready = canSend(text, files, streaming || mode !== "typing");

  useLayoutEffect(() => {
    const input = field.current;
    if (!input) return;
    let width = -1;
    const fit = () => {
      if (width === input.clientWidth) return;
      width = input.clientWidth;
      input.style.height = "auto";
      const style = getComputedStyle(input);
      const limit = 7 * parseFloat(style.lineHeight) + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      input.style.height = `${Math.min(limit, input.scrollHeight)}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(input);
    return () => observer.disconnect();
  }, [text, recording]);

  function write(value: string) {
    setText(value);
    onTextChange?.(value);
  }
  function replaceFiles(value: File[]) {
    setFiles(value);
    onFilesChange?.(value);
  }
  function cancel() {
    cancelRecording?.();
    setMode("typing");
    requestAnimationFrame(() => field.current?.focus());
  }
  async function microphone() {
    if (!transcribe) return onVoice?.();
    if (mode === "typing") {
      setMode("opening");
      const opened = !startRecording || await startRecording();
      if (opened !== null) setMode(opened ? "recording" : "typing");
    } else if (mode === "recording") {
      setMode("transcribing");
      try {
        const heard = await transcribe();
        if (heard) write(text ? `${text.trimEnd()} ${heard}` : heard);
      } finally {
        setMode("typing");
        requestAnimationFrame(() => field.current?.focus());
      }
    }
  }

  return (
    <form
      className={cn("relative rounded-2xl bg-card p-4 text-ink shadow-(--shadow-surface)", dragging && "ring-2 ring-brand", className)}
      onSubmit={(event) => {
        event.preventDefault();
        if (!ready || !onSubmit || validate?.() === false) return;
        onSubmit(text.trim(), [], files);
        write("");
        replaceFiles([]);
        field.current?.focus();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && recording) {
          event.stopPropagation();
          cancel();
        }
      }}
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        if (attach) setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (attach && event.dataTransfer.files.length) replaceFiles([...files, ...event.dataTransfer.files]);
      }}
    >
      {streaming && <span aria-hidden className="conversation-stream" />}
      {files.length > 0 && (
        <ul aria-label={labels.attachedFiles} className="mb-3 flex flex-wrap gap-2">
          {files.map((file, index) => (
            <li key={index} className="conversation-row flex min-w-0 items-center gap-2 p-1 pr-1.5 inset-ring inset-ring-border">
              <span className="grid size-9 shrink-0 place-items-center rounded-md bg-card text-ink-secondary inset-ring inset-ring-ink/10">
                <FileLines aria-hidden className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-body leading-4 font-medium">{file.name}</p>
                <p className="text-xs text-ink-secondary tabular-nums">{fileSize(file.size)}</p>
              </div>
              <IconButton size="xs" className="size-6!" aria-label={labels.removeFile(file.name)} onClick={() => replaceFiles(files.filter((_, i) => i !== index))}><X /></IconButton>
            </li>
          ))}
        </ul>
      )}
      {recording ? <Recording cancel={cancel} /> : (
        <textarea
          ref={field}
          aria-label={label ?? words.chat.message}
          rows={1}
          placeholder={placeholder}
          readOnly={mode === "transcribing"}
          value={text}
          className="block w-full min-w-0 resize-none bg-transparent text-sm placeholder:text-ink-tertiary focus:outline-none"
          onChange={(event) => write(event.currentTarget.value)}
          onPaste={(event) => {
            if (attach && event.clipboardData.files.length) {
              event.preventDefault();
              replaceFiles([...files, ...event.clipboardData.files]);
            }
          }}
          onKeyDown={(event) => {
            if (!submitsDraft(event.key, event.shiftKey, event.nativeEvent)) return;
            event.preventDefault();
            if (ready) event.currentTarget.form?.requestSubmit();
          }}
        />
      )}
      <div className="mt-4 flex items-center justify-between gap-2">
        {attach && (
          <>
            <input ref={picker} type="file" hidden multiple accept={accept} onChange={(event) => {
              const input = event.currentTarget;
              if (input.files?.length) replaceFiles([...files, ...input.files]);
              input.value = "";
            }} />
            <IconButton data-slot="prompt-attach" size="sm" variant="outline" className="conversation-attach" aria-label={labels.attach} onClick={() => picker.current?.click()}>
              <Plus className="size-3.5!" strokeWidth={1.3} />
            </IconButton>
          </>
        )}
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          {onVoice && transcribe && (
            <Tooltip content={words.agent.call}>
              <IconButton data-slot="prompt-call" size="sm" aria-label={words.agent.call} onClick={onVoice}><Phone /></IconButton>
            </Tooltip>
          )}
          {(onVoice || transcribe) && (
            <IconButton data-slot="prompt-mic" size="sm" aria-label={recording ? labels.transcribe : labels.voiceInput}
              data-recording={recording ? "" : undefined} aria-busy={mode === "transcribing"} onClick={() => void microphone()}>
              {recording ? <Check /> : <Mic strokeWidth={1.2} />}
            </IconButton>
          )}
          <IconButton
            data-slot="prompt-send" size="sm" type={streaming ? "button" : "submit"} variant={ready || streaming ? "solid" : "ghost"}
            disabled={!ready && !streaming} aria-label={streaming ? labels.stop : labels.send}
            className="conversation-send disabled:text-ink-tertiary! disabled:opacity-100! disabled:inset-ring disabled:inset-ring-border"
            onClick={streaming ? (event) => {
              // Cancelling can synchronously turn this same button back into a submitter.
              event.preventDefault();
              onStop?.();
            } : undefined}
          >
            {streaming ? <Square className="size-3.5!" /> : <ArrowUp className="conversation-arrow" strokeWidth={ready ? 1.3 : 1.125} />}
          </IconButton>
        </div>
      </div>
    </form>
  );
}
