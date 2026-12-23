import { createContext, useContext } from "react";
import { useAuiState } from "@assistant-ui/react";

import type { QuestionArtifact, QuestionOption } from "@timbal-ai/timbal-react";

import { words } from "@/house/locale";

// The ids and labels an agent writes for yes and for no, in the house's two languages.
const YES = /^(approve|allow|accept|confirm|yes|ok|aprobar|aceptar|confirmar|sí|si)\b/i;
const NO = /^(deny|reject|decline|cancel|no|denegar|rechazar|cancelar)\b/i;
const says = (option: QuestionOption, pattern: RegExp) => pattern.test(option.id) || pattern.test(option.label);

/** An approval is a question with exactly two answers: one that says yes and one that says no. */
export function approvalOf(artifact: QuestionArtifact) {
  if (artifact.multi || artifact.options.length !== 2) return null;
  const approve = artifact.options.find((option) => says(option, YES));
  const deny = artifact.options.find((option) => says(option, NO));
  return approve && deny && approve !== deny ? { approve, deny } : null;
}

/**
 * What a click on an approval sends, as the person's message: the house's
 * fixed words, tied to the request by its id. Never a label the model wrote,
 * which could say anything the button did not.
 */
export const approvalAnswer = {
  approved: (request: string) => words.chat.approved(request),
  denied: (request: string) => words.chat.denied(request),
};

/** Whether a message is the house's approval or denial of `request`. */
export function approvalGiven(text: string, request: string): "approved" | "denied" | null {
  if (text === approvalAnswer.approved(request)) return "approved";
  if (text === approvalAnswer.denied(request)) return "denied";
  return null;
}

/** The tool call an artifact came from, set by the step that draws it. */
export const ArtifactCallContext = createContext<string | undefined>(undefined);

/** The id a request is answered by: the tool call that asked, or the message that carries it. */
export function useRequestId() {
  const call = useContext(ArtifactCallContext);
  const message = useAuiState((state) => state.message.id);
  return call ?? message;
}
