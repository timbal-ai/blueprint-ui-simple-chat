/** The id the menu gives the whole set; the scope it stands for is `null`. */
export const WHOLE_SET = "all";

/** Up to two initials of a name: "North · Retail" gives "NR"; none without a name. */
export function initials(name?: string | null) {
  return (name ?? "")
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word))
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}
