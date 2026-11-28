import type { ArtifactRegistry, ThreadComponents } from "@timbal-ai/timbal-react";

import { ChartArtifactSlot } from "@/templates/chat/chart-artifact-slot";
import { Composer } from "@/templates/chat/composer";
import { ScrollToBottom } from "@/templates/chat/scroll-to-bottom";
import { Suggestions } from "@/templates/chat/suggestions";
import { Welcome } from "@/templates/chat/welcome";

/**
 * The parts of the runtime's `Thread` this app draws itself, so they wear the
 * platform's buttons and type. Messages, markdown, tool rows and the edit
 * composer stay the runtime's: they read the theme's tokens directly. Pass to
 * `<Thread components={chatComponents} />`.
 */
export const chatComponents: ThreadComponents = { Welcome, Composer, Suggestions, ScrollToBottom };

/** Artifact renderers merged over the runtime's defaults: `<Thread artifacts={{ renderers }} />`. */
export const chatArtifactRenderers = { chart: ChartArtifactSlot } as ArtifactRegistry;
