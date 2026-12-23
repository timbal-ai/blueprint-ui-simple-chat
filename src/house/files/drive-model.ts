import type { DriveEntry } from "./file-browser";

/** The supplied tree may only be the visible share of the drive. */
export function driveUsage(entries: readonly DriveEntry[], used: number, other: string) {
  const sizes = new Map<DriveEntry,number>();
  const kinds = new Map<string,number>();
  function visit(entry:DriveEntry): number {
    const bytes = "children" in entry ? entry.children.reduce((sum,row) => sum+visit(row),0) : Math.max(0,entry.bytes);
    sizes.set(entry,bytes);
    if ("bytes" in entry && bytes) {
      const kind = entry.kind?.trim() || other;
      kinds.set(kind,(kinds.get(kind) ?? 0)+bytes);
    }
    return bytes;
  }
  const total = entries.reduce((sum,row) => sum+visit(row),0);
  if (used > total) kinds.set(other,(kinds.get(other) ?? 0)+used-total);
  return {sizes,kinds:[...kinds].sort((a,b) => b[1]-a[1]), total: Math.max(used,total)};
}
