import { FileLines } from "@/house/icons";
import { labels } from "./labels";
import "./conversation.css";

interface MessageProps {
  role: "user";
  content: string;
  attachments?: readonly { id: string; name: string }[];
}

/** Sent messages are plain text. Attachment names never become links or image sources. */
export function Message({ content, attachments }: MessageProps) {
  return (
    <div className="flex min-w-0 flex-col items-end gap-2 text-ink">
      {attachments?.length ? (
        <ul aria-label={labels.attachedFiles} className="flex max-w-full flex-wrap justify-end gap-1.5">
          {attachments.map(({ id, name }) => (
            <li key={id} className="flex h-8 min-w-0 items-center gap-1.5 rounded-full bg-card pr-3 pl-2 text-body leading-normal ring-1 ring-border">
              <FileLines aria-hidden className="size-4 shrink-0 text-ink-secondary" />
              <span className="truncate">{name}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {content ? <p className="max-w-4/5 rounded-2xl bg-muted px-4 py-2.5 text-sm leading-relaxed wrap-anywhere">{content}</p> : null}
    </div>
  );
}
