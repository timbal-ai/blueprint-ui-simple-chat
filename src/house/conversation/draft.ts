import { num } from "@/house/format";

export function submitsDraft(key: string, shift: boolean, event: { isComposing: boolean; keyCode: number }) {
  // WebKit can end composition just before dispatching the final keydown.
  return key === "Enter" && !shift && !event.isComposing && event.keyCode !== 229;
}

export function canSend(text: string, files: readonly File[], busy: boolean) {
  return !busy && (text.trim().length > 0 || files.length > 0);
}

export function fileSize(bytes: number) {
  if (bytes < 1024) return `${num(bytes)} B`;
  if (bytes < 1024 * 1024) return `${num(Math.round(bytes / 1024))} KB`;
  return `${num(bytes / (1024 * 1024), 1)} MB`;
}
