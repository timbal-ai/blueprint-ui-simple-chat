import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent } from "react";

import { PromptBox } from "@/chat/prompt-box";
import { callHeard, inCall } from "@/chat/voice/call-status";
import { PillCall } from "@/house/agent/copilot-call";
import { useCopilotCapabilities } from "@/house/agent/copilot-capabilities";
import { PillCapsule, PillRound, PillStatus } from "@/house/agent/copilot-pill-face";
import { useCopilot, useCopilotVoice } from "@/house/agent/copilot-state";
import { statusFace, useCopilotStatus } from "@/house/agent/copilot-status";
import type { CopilotConfig } from "@/house/config";
import { MessageSquare, PanelRight } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { IconButton } from "@/stacks/ui/icon-button";
import { Tooltip } from "@/stacks/ui/tooltip";

/**
 * The copilot's way in, floating at the bottom centre of the page sheet: the
 * mark, the placeholder, the mic (only where voice is on) and the button that
 * opens the docked panel. At rest it is a short capsule; focus or text in it
 * grows it wider on one motion (`--duration-medium`, `--ease-smooth-out`), and
 * with nothing typed it contracts again on blur or Escape. Enter sends the text
 * the way a screen's own question goes (`useCopilot().ask`): the panel opens
 * and the text is the conversation's next message.
 *
 * It is `PromptBox` in its `pill` form inside a capsule, not a composer of its
 * own; the thread's composer is in the panel. A fade under it lets the page's
 * last rows dissolve instead of being cut (`PageBody` leaves the room).
 *
 * A run behind the closed panel (`useCopilotStatus`) takes the capsule's line
 * while it is at rest: what the agent is doing, that it waits for the person,
 * that it is done or that it failed (`PillStatus`); the line opens the panel.
 * Being typed in, the pill stays the field. A screen reader hears each change
 * of state once, also where the pill is not drawn and the rail's row says it.
 *
 * A voice call goes on when the panel closes, and takes the whole capsule for
 * as long as it lasts (`PillCall`), before a run's state and at every width,
 * so it is always in sight with its mute and its hang up. The rail's row then
 * says the run.
 *
 * Below `sm`, or short of room beside a pager, it is the mark alone at
 * the bottom right. The two share the sheet's floating row. `shown` is
 * false while the panel is open and on a route whose page fills the sheet
 * to its edges (`noPill` in `nav.ts`); there a call stands short, a step above
 * the page's own controls.
 */
export function CopilotPill({ copilot, shown }: { copilot: CopilotConfig; shown: boolean }) {
  const name = copilot.name;
  const { ask, open: panelOpen, toggle, setOpen, startVoice } = useCopilot();
  const voice = useCopilotVoice();
  const { status, dismiss } = useCopilotStatus();
  const capabilities = useCopilotCapabilities();
  const [text, setText] = useState("");
  const [focused, setFocused] = useState(false);
  const capsule = useRef<HTMLDivElement>(null);
  const grown = focused || text.length > 0;
  const face = statusFace(status, name);
  const working = status.kind === "working";
  // The state takes the line only while the pill is at rest: a question being typed keeps the field.
  const told = grown ? null : face;
  const call = inCall(voice) ? voice : null;
  const raised = call !== null && !shown && !panelOpen;
  const visible = shown || raised;
  const open = () => setOpen(true);

  // Hidden, nothing in it can hold focus: the next time it shows it starts at rest.
  useEffect(() => {
    if (!shown) setFocused(false);
  }, [shown]);

  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    // A pointer press must not move a button out from under the click.
    if (!event.target.closest("button") || event.target.matches(":focus-visible")) setFocused(true);
  };
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    event.preventDefault();
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setFocused(false);
  };
  // Anywhere on the capsule that is not a control is the text field.
  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    if (call || told || (event.target as HTMLElement).closest("button, textarea")) return;
    capsule.current?.querySelector("textarea")?.focus();
  };

  return (
    <>
      <span role="status" aria-live="polite" className="sr-only">
        {face?.heard}
      </span>
      <span role="status" aria-live="polite" className="sr-only">
        {call && !panelOpen ? callHeard(call, name) : null}
      </span>
      <div
        aria-hidden
        data-slot="copilot-fade"
        data-shown={shown ? "" : undefined}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-linear-to-t from-background to-transparent opacity-0 transition-opacity duration-(--duration-medium) ease-(--ease-smooth-out) data-shown:opacity-100 max-sm:hidden motion-reduce:transition-none"
      />
      <div
        data-slot="copilot-pill"
        data-shown={visible ? "" : undefined}
        data-call={call ? "" : undefined}
        data-raised={raised ? "" : undefined}
        inert={!visible}
        aria-hidden={visible ? undefined : true}
        className="@container/pill pointer-events-none absolute inset-x-0 bottom-(--sheet-float-end) z-30 flex items-end justify-center px-4 opacity-0 transition-opacity duration-(--duration-fast) ease-(--ease-smooth-out) data-shown:opacity-100 max-sm:justify-end motion-reduce:transition-none"
      >
        <div className={cn("pointer-events-auto min-w-0", !call && "max-sm:hidden")}>
          <PillCapsule
            data-slot="copilot-capsule"
            ref={capsule}
            grown={grown}
            call={call !== null}
            role={call ? "group" : undefined}
            aria-label={call ? words.chat.callWith(name) : undefined}
            onClick={onClick}
            className={cn("max-w-full", !call && !told && "cursor-text")}
          >
            {call ? (
              <PillCall call={call} name={name} shown={visible} onOpen={open} />
            ) : told ? (
              <PillStatus face={told} name={name} working={working} onOpen={open} onDismiss={dismiss} />
            ) : null}
            {/* Kept mounted under the call's and the state's line, so a question half typed is still there. */}
            <div className={call || told ? "hidden" : "contents"} onFocus={onFocus} onBlur={onBlur} onKeyDown={onKeyDown}>
              <MessageSquare className="mr-2 size-4 shrink-0 text-ink-secondary" />
              <PromptBox
                variant="pill"
                aria-label={words.agent.askLabel(name)}
                placeholder={words.agent.askLabel(name)}
                attach={capabilities.files}
                onVoice={startVoice}
                dictate={copilot.transcribe ?? undefined}
                onTextChange={setText}
                onSubmit={(question, _tools, files) => ask(question, files)}
                className="min-w-0 flex-1"
              />
              <span aria-hidden className="mx-1.5 h-5 w-px shrink-0 bg-hairline" />
              <Tooltip content={words.agent.openLabel(name)} shortcut={["⌘", "J"]} placement="top">
                <IconButton variant="ghost" size="sm" className="mr-2" aria-label={words.agent.openLabel(name)} onClick={toggle}>
                  <PanelRight />
                </IconButton>
              </Tooltip>
            </div>
          </PillCapsule>
        </div>
        {call ? null : (
          <div className="pointer-events-auto flex sm:hidden">
            <PillRound face={face} name={name} working={working} onOpen={toggle} />
          </div>
        )}
      </div>
    </>
  );
}
