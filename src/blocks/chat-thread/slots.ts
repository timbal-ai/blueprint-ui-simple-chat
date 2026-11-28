import type { ArtifactRegistry, ThreadComponents } from "@timbal-ai/timbal-react";

import { ChartArtifactSlot } from "@/blocks/chat-thread/chart-artifact-slot";
import { Composer } from "@/blocks/chat-thread/composer";
import { ScrollToBottom } from "@/blocks/chat-thread/scroll-to-bottom";
import { Suggestions } from "@/blocks/chat-thread/suggestions";
import { Welcome } from "@/blocks/chat-thread/welcome";

/**
 * The parts of the runtime's `Thread` this app draws itself, so they wear the
 * platform's buttons and type. Messages, markdown, tool rows and the edit
 * composer stay the runtime's: they read the theme's tokens directly. Pass to
 * `<Thread components={chatComponents} />`.
 */
export const chatComponents: ThreadComponents = { Welcome, Composer, Suggestions, ScrollToBottom };

/** Artifact renderers merged over the runtime's defaults: `<Thread artifacts={{ renderers }} />`. */
export const chatArtifactRenderers = { chart: ChartArtifactSlot } as ArtifactRegistry;
