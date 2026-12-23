/**
 * The words of the house's ready-made compositions (a cover grid, a queue, a
 * document list…), in English. `ready-es.ts` has the same shape; the main packs
 * include these words, so a piece reads them as `words.cover.…`.
 */
export const readyEn = {
  pay: {
    net: "Net pay",
    gross: "Gross pay",
    taken: "Total deducted",
    earnings: "Earnings",
    deductions: "Deductions",
    employer: "Paid by the employer",
    cost: (total: string) => `${total} cost in all`,
    changed: "Changed",
    moved: (change: string) => `${change} on last period`,
    period: "Period",
    paid: "Paid on",
    method: "Paid by",
  },
  activity: {
    yesterday: "Yesterday",
    note: "Note",
    notePlaceholder: "Leave a note…",
    post: "Post",
    nothing: "Nothing has happened yet.",
    more: (hidden: number) => `Show ${hidden} more`,
    less: "Show less",
  },
  documents: {
    none: "No documents yet.",
    updated: (day: string) => `added ${day}`,
    expired: (day: string) => `Expired ${day}`,
    expiresToday: "Expires today",
    expiresIn: (days: string, count: number) => `Expires in ${days} ${count === 1 ? "day" : "days"}`,
    until: (day: string) => `Valid until ${day}`,
  },
  checklist: {
    other: "Other tasks",
    of: (done: string, total: string) => `${done} of ${total} done`,
    due: (day: string) => `By ${day}`,
    late: (day: string) => `Late, due ${day}`,
  },
  queue: {
    overdue: "Overdue",
    waiting: "Waiting",
    decided: "Decided",
    clear: "Nothing waits for a decision",
    clearText: "New requests land here, the oldest first.",
  },
  cover: {
    nobody: "Nobody",
    notNeeded: "Not needed",
    of: (have: string, need: string) => `${have} of ${need}`,
    short: (missing: string) => `${missing} short`,
    missing: "Missing",
    expired: "Expired",
    expiresIn: (days: string, count: number) => (count === 0 ? "Expires today" : `In ${days} ${count === 1 ? "day" : "days"}`),
    until: (day: string) => `valid until ${day}`,
  },
};

export type ReadyWords = typeof readyEn;
