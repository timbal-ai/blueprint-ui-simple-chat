import { uploadSize } from "@/house/controls/file-upload-model";
import { num } from "@/house/format";
import type { DriveEntry, Transfer } from "./file-browser";

/** The supplied tree may only be the visible share of the drive. */
export function driveUsage(entries: readonly DriveEntry[], used: number, other: string) {
  const sizes = new Map<DriveEntry, number>();
  const kinds = new Map<string, number>();
  function visit(entry: DriveEntry): number {
    const bytes = "children" in entry ? entry.children.reduce((sum, row) => sum + visit(row), 0) : Math.max(0, entry.bytes);
    sizes.set(entry, bytes);
    if ("bytes" in entry && bytes) {
      const kind = entry.kind?.trim() || other;
      kinds.set(kind, (kinds.get(kind) ?? 0) + bytes);
    }
    return bytes;
  }
  const total = entries.reduce((sum, row) => sum + visit(row), 0);
  if (used > total) kinds.set(other, (kinds.get(other) ?? 0) + used - total);
  return { sizes, kinds: [...kinds].sort((a, b) => b[1] - a[1]), total: Math.max(used, total) };
}

export function driveSize(bytes: number) {
  return bytes >= 2 ** 30 ? `${num(bytes / 2 ** 30, 1)} GB` : uploadSize(Math.max(0, bytes));
}

export function queueStats(files: readonly Transfer[]) {
  const bytes = files.reduce((sum, file) => sum + Math.max(0, file.bytes), 0);
  const sent = files.reduce((sum, file) => sum + Math.max(0, Math.min(file.bytes, file.sent)), 0);
  const pending = files.filter((file) => file.sent < file.bytes);
  const active = pending.filter((file) => !file.paused);
  const rate = active.reduce((sum, file) => sum + Math.max(0, file.rate ?? 0), 0);
  const left = active.reduce((sum, file) => sum + file.bytes - file.sent, 0);
  return { bytes, sent, pending, active, rate, seconds: rate ? Math.ceil(left / rate) : 0 };
}
