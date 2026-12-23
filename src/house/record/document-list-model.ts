import { daysBetween } from "@/house/format";
import type { StateDef } from "@/house/state/define";

/** One document of a record: a contract, a certificate, a licence, a signed form. */
export interface DocumentRow {
  id: string;
  name: string;
  /** What kind it is, in the product's word: "Contract", "Forklift licence". */
  kind?: string;
  /** When it was last added or signed (YYYY-MM-DD). */
  updated?: string;
  /** The day it stops being valid (YYYY-MM-DD): the list says it when it is near or past. */
  expires?: string;
  /** A state of the product's own that is not about time ("unsigned"): a key of `src/app/states.ts`, or written out. The normal state says nothing. */
  state?: string | StateDef;
  /** Where the file opens (an `/api/…` path or an https link): it goes through `safeHref`. */
  href?: string;
}

export type ExpiryStand = "expired" | "soon" | "valid" | "none";

/** Where a document stands against its expiry, `soon` days ahead counting as near. */
export function expiryOf(doc: DocumentRow, today: string, soon: number): { stand: ExpiryStand; days: number } {
  if (!doc.expires) return { stand: "none", days: Infinity };
  const days = daysBetween(today, doc.expires);
  return { stand: days < 0 ? "expired" : days <= soon ? "soon" : "valid", days };
}

const RANK: Record<ExpiryStand, number> = { expired: 0, soon: 1, valid: 2, none: 2 };

/** The exceptions first (expired, then the nearest to expire); the rest keep the order they came in. */
export function documentOrder(docs: DocumentRow[], today: string, soon: number) {
  return docs
    .map((doc, index) => ({ doc, index, ...expiryOf(doc, today, soon) }))
    .sort((a, b) => RANK[a.stand] - RANK[b.stand] || (a.stand === "valid" || a.stand === "none" ? a.index - b.index : a.days - b.days));
}
