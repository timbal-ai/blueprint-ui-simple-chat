import { useAuiState } from "@assistant-ui/react";
import { useThreadRuntime, type ArtifactRendererProps, type QuestionArtifact } from "@timbal-ai/timbal-react";

import { config } from "@/app/config";
import { approvalAnswer, approvalGiven, approvalOf, useRequestId } from "@/chat/thread/approval-answer";
import { words } from "@/house/locale";
import { ApprovalRequest, type ApprovalStatus } from "@/stacks/ui/approval-request";
import { ClarifyingQuestion } from "@/house/conversation/clarifying-question";

/**
 * What an agent may add to a `question` artifact so it reads as an approval.
 * The runtime's type has only `prompt` and `options`; these ride on the same
 * object, checked by `artifact-shape.ts` before the card is drawn. Who asks
 * is the house's line, never the agent's: the card always says it is a
 * request.
 */
interface ApprovalFields {
  /** The action, as a short name: "Refund Fernbrook". Falls back to `prompt`. */
  title?: string;
  details?: { label: string; value: string; mono?: boolean }[];
  risk?: "low" | "high";
  /** What cannot be undone. */
  warning?: string;
}

/** The message the person sent right after this one, if they have: the answer already given when a past conversation is opened. */
function useGivenAnswer() {
  return useAuiState((state) => {
    const index = state.thread.messages.findIndex((message) => message.id === state.message.id);
    const next = index === -1 ? undefined : state.thread.messages[index + 1];
    if (next?.role !== "user") return null;
    return next.content
      .map((part) => (part.type === "text" ? part.text : ""))
      .join("")
      .trim();
  });
}

/**
 * The runtime's human-in-the-loop channel. An agent that
 * needs a person returns a `question` artifact from a tool; the answer goes
 * back as the person's next message, which is what the agent reads.
 *
 * Two options that say yes and no (`approve` / `deny`) are an approval:
 * `ApprovalRequest`, with the details, risk and warning the artifact carries.
 * Its buttons send the house's fixed words with the request's id
 * (`approval-answer.ts`), never the model's labels, and it offers no "always
 * allow": every approval is one person's one decision. Anything else is
 * `ClarifyingQuestion`: numbered answers, or a typed one.
 *
 * Mounted as the `question` renderer of the thread's artifact registry.
 */
export function QuestionArtifactView({ artifact }: ArtifactRendererProps<QuestionArtifact>) {
  const runtime = useThreadRuntime();
  const given = useGivenAnswer();
  const request = useRequestId();
  const answer = (text: string) => runtime.append({ role: "user", content: [{ type: "text", text }] });
  const approval = approvalOf(artifact);

  if (approval) {
    const extra = artifact as QuestionArtifact & ApprovalFields;
    // An answer from before the house's words (an older conversation) still reads by the button's label.
    const decided = given === null ? null : (approvalGiven(given, request) ?? (given === approval.approve.label ? "approved" : "denied"));
    const status: ApprovalStatus | undefined = decided ?? undefined;
    return (
      <ApprovalRequest
        overline={words.chat.asksApproval(config.copilot?.name)}
        title={extra.title ?? artifact.prompt ?? words.chat.approve}
        description={extra.title ? artifact.prompt : approval.approve.description}
        details={extra.details}
        risk={extra.risk}
        warning={extra.warning}
        status={status}
        allowAlways={false}
        onApprove={() => answer(approvalAnswer.approved(request))}
        onDeny={() => answer(approvalAnswer.denied(request))}
        className="thread-approval my-1"
      />
    );
  }

  const picked = given === null ? undefined : artifact.options.find((option) => option.label === given);
  return (
    <ClarifyingQuestion
      question={artifact.prompt ?? words.chat.whichOne}
      options={artifact.options.map((option) => ({ id: option.id, label: option.label, meta: option.description }))}
      allowOther
      hint=""
      value={given === null ? undefined : picked ? { optionId: picked.id } : { text: given }}
      onValueChange={(value) => {
        if (!value || given !== null) return;
        answer("text" in value ? value.text : (artifact.options.find((option) => option.id === value.optionId)?.label ?? value.optionId));
      }}
      className="my-1"
    />
  );
}
