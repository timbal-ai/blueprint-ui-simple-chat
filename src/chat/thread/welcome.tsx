import { useThread, type ThreadWelcomeProps } from "@timbal-ai/timbal-react";

import { Suggestions } from "@/chat/thread/suggestions";
import { words } from "@/house/locale";

/**
 * The empty thread: one line at heading size, and the product's starter
 * prompts under it when it has any. No explanation: the composer below
 * already says what to do.
 */
export function Welcome({ config, suggestions, showWelcomeSuggestions = true, Suggestions: SuggestionsSlot = Suggestions }: ThreadWelcomeProps) {
  const isEmpty = useThread((state) => state.messages.length === 0);
  if (!isEmpty) return null;

  return (
    <div className="aui-thread-welcome-root mx-auto my-auto flex w-full max-w-(--thread-max-width) grow flex-col items-center justify-center gap-6 px-4 text-center">
      {config?.icon ? <div className="-mb-2 grid place-items-center text-ink">{config.icon}</div> : null}
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-normal text-balance text-ink-strong">{config?.heading ?? words.chat.askAnything}</h2>
        {config?.subheading ? <p className="text-pretty text-ink-secondary">{config.subheading}</p> : null}
      </div>
      {showWelcomeSuggestions ? <SuggestionsSlot suggestions={suggestions} className="justify-center" /> : null}
    </div>
  );
}
