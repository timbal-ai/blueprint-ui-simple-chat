import { words } from "@/house/locale";

/**
 * What a message may carry. The API sets no limit this app can read, so these
 * are the interface's own: a file over the size, or more files than the count,
 * is refused in the composer before anything is uploaded.
 */
export interface FileLimits {
  maxFiles: number;
  maxBytes: number;
}

const FILE_LIMITS: FileLimits = { maxFiles: 5, maxBytes: 20 * 1024 * 1024 };

const megabytes = (bytes: number) => `${Math.round(bytes / (1024 * 1024))} MB`;

/** Why these files cannot be sent, in words, or null when they can. */
export function fileProblem(files: File[], limits: FileLimits = FILE_LIMITS): string | null {
  if (files.length > limits.maxFiles) return words.chat.tooMany(limits.maxFiles, files.length - limits.maxFiles);
  const big = files.find((file) => file.size > limits.maxBytes);
  if (big) return words.chat.tooBig(big.name, megabytes(limits.maxBytes));
  const empty = files.find((file) => file.size === 0);
  if (empty) return words.chat.empty(empty.name);
  const refused = files.find((file) => !fileAccepted(file));
  if (refused) return words.chat.wrongType(refused.name);
  return null;
}

/**
 * The types the upload takes, as the runtime's own adapter lists them
 * (`DEFAULT_UPLOAD_ACCEPT`): images, PDF, text and the office files named.
 * The file picker offers only these; a file dropped or pasted is checked
 * against them before anything is uploaded.
 */
export const FILE_ACCEPT = "image/*,application/pdf,text/*,.md,.json,.csv,.tsv,.xlsx,.docx";

/** Whether a file is one of `accept`: by its type, or by its extension when the browser gives no type. */
export function fileAccepted(file: Pick<File, "name" | "type">, accept: string = FILE_ACCEPT): boolean {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept.split(",").some((entry) => {
    const rule = entry.trim().toLowerCase();
    if (!rule) return false;
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}
