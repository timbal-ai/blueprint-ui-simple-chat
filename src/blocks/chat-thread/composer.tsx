import { createContext, useContext, type KeyboardEvent, type ReactNode } from "react";
import {
  AuiIf,
  ComposerAttachments,
  ComposerPrimitive,
  useComposerRuntime,
  type ComposerProps,
} from "@timbal-ai/timbal-react";
import { cn } from "@/lib/utils";

import { ArrowUp, Plus, Square } from "@/ui/icons";
import { Button } from "@/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";

export interface ComposerSlots {
  /** Beside the attach button: a control that starts something other than a message (a voice call). */
  actions?: ReactNode;
  /** Above the composer, in the thread's column: what that control is doing (a live call). */
  banner?: ReactNode;
  /** False where the thread takes no uploads: the attach button and the drop zone go. */
  attachments?: boolean;
}

/**
 * How `ChatThread` hands its `composerActions` and `composerBanner` to the
 * composer. A context instead of props, so the slot the runtime mounts stays
 * the same component and never loses what is typed in it.
 */
export const ComposerSlotsContext = createContext<ComposerSlots>({});

/**
 * The composer slot, drawn as the platform's (`packages/chat/src/ui/chat-composer.tsx`):
 * a 24px face with a hairline that firms up on hover and focus and one soft
 * drop under it; round 32px buttons with 18px glyphs, the attach button on the
 * paper face and send on the charcoal one.
 *
 * Behaviour is the runtime's (`ComposerPrimitive`: Enter sends, Shift+Enter
 * breaks the line, drop or pick files, send turns into stop while a run
 * streams).
 *
 * `showAttachments` defaults to on: the chat page enables uploads on its
 * `TimbalRuntimeProvider`. Pass `false` where the provider has none.
 */
export function Composer({
  placeholder = "Send a message…",
  showAttachments = true,
  toolbar,
  sendTooltip = "Send message",
  noAutoFocus,
  className,
}: ComposerProps) {
  const composer = useComposerRuntime();
  const slots = useContext(ComposerSlotsContext);
  const attach = showAttachments && slots.attachments !== false;
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      composer.send();
    }
  };

  const shellClass =
    "aui-composer-shell flex w-full flex-col overflow-hidden rounded-(--composer-radius) border border-composer-border bg-composer-bg shadow-(--shadow-composer) transition-[border-color] duration-(--duration-quick) ease-(--ease-smooth-out) hover:border-composer-border-hover focus-within:border-composer-border-focus focus-within:hover:border-composer-border-focus";

  const shell = (
    <>
      {attach ? <ComposerAttachments /> : null}
      <ComposerPrimitive.Input
        asChild
        placeholder={placeholder}
        rows={1}
        autoFocus={!noAutoFocus}
        aria-label="Message input"
        onKeyDown={onKeyDown}
      >
        <textarea className="aui-composer-input block max-h-48 min-h-[4.5rem] w-full resize-none overflow-y-auto overscroll-y-contain field-sizing-content bg-transparent pt-4 pr-6 pb-3 pl-4 text-ink outline-none sm:min-h-[4.75rem] sm:pt-5 sm:pr-7 sm:pl-5" />
      </ComposerPrimitive.Input>
      <div className="flex items-center justify-between gap-2 px-2.5 pb-3 sm:px-3">
        <div className="flex min-w-0 items-center gap-1.5">
          {attach ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <ComposerPrimitive.AddAttachment asChild>
                  <Button type="button" iconOnly round aria-label="Add attachment" className="text-ink-secondary">
                    <Plus className="size-[18px]" />
                  </Button>
                </ComposerPrimitive.AddAttachment>
              </TooltipTrigger>
              <TooltipContent side="top">Add attachment</TooltipContent>
            </Tooltip>
          ) : null}
          {slots.actions}
          {toolbar}
        </div>

        <AuiIf condition={(state) => !state.thread.isRunning}>
          <Tooltip>
            <TooltipTrigger asChild>
              <ComposerPrimitive.Send asChild>
                <Button
                  type="submit"
                  variant="primary"
                  iconOnly
                  round
                  aria-label="Send message"
                  className="disabled:opacity-40"
                >
                  <ArrowUp className="size-[18px]" strokeWidth={2} />
                </Button>
              </ComposerPrimitive.Send>
            </TooltipTrigger>
            <TooltipContent side="top">{sendTooltip}</TooltipContent>
          </Tooltip>
        </AuiIf>
        <AuiIf condition={(state) => state.thread.isRunning}>
          <Tooltip>
            <TooltipTrigger asChild>
              <ComposerPrimitive.Cancel asChild>
                <Button type="button" variant="primary" iconOnly round aria-label="Stop generating">
                  <Square className="size-[18px]" />
                </Button>
              </ComposerPrimitive.Cancel>
            </TooltipTrigger>
            <TooltipContent side="top">Stop generating</TooltipContent>
          </Tooltip>
        </AuiIf>
      </div>
    </>
  );

  return (
    <ComposerPrimitive.Root className={cn("aui-composer-root relative flex w-full flex-col gap-2", className)}>
      {slots.banner}
      {attach ? (
        <ComposerPrimitive.AttachmentDropzone
          className={cn(shellClass, "data-[dragging=true]:border-dashed data-[dragging=true]:border-ink-secondary")}
        >
          {shell}
        </ComposerPrimitive.AttachmentDropzone>
      ) : (
        <div className={shellClass}>{shell}</div>
      )}
    </ComposerPrimitive.Root>
  );
}
