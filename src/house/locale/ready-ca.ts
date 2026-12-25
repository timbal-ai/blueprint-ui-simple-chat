import type { ReadyWords } from "./ready-en";

/** The words of the house's ready-made compositions, in Catalan (`config.locale: "ca"`). */
export const readyCa: ReadyWords = {
  pay: {
    net: "Líquid a percebre",
    gross: "Total meritat",
    taken: "Total a deduir",
    earnings: "Meritacions",
    deductions: "Deduccions",
    employer: "A càrrec de l’empresa",
    cost: (total: string) => `${total} de cost total`,
    changed: "Canvia",
    moved: (change: string) => `${change} sobre l’anterior`,
    period: "Període",
    paid: "Pagada el",
    method: "Forma de pagament",
  },
  activity: {
    yesterday: "Ahir",
    note: "Nota",
    notePlaceholder: "Deixa una nota…",
    post: "Publica",
    nothing: "Encara no ha passat res.",
    more: (hidden: number) => `Mostra’n ${hidden} més`,
    less: "Mostra’n menys",
  },
  documents: {
    none: "Encara no hi ha documents.",
    updated: (day: string) => `pujat el ${day}`,
    expired: (day: string) => `Va caducar el ${day}`,
    expiresToday: "Caduca avui",
    expiresIn: (days: string, count: number) => `Caduca d’aquí a ${days} ${count === 1 ? "dia" : "dies"}`,
    until: (day: string) => `Vigent fins al ${day}`,
  },
  checklist: {
    other: "Altres tasques",
    of: (done: string, total: string) => (total === "1" ? `${done} d’1 feta` : `${done} de ${total} fetes`),
    due: (day: string) => `Fins al ${day}`,
    late: (day: string) => `Vençuda el ${day}`,
  },
  queue: {
    overdue: "Fora de termini",
    waiting: "Per decidir",
    decided: "Decidides",
    clear: "No hi ha res per decidir",
    clearText: "Les sol·licituds noves arriben aquí, la més antiga primer.",
  },
  cover: {
    nobody: "Ningú",
    notNeeded: "No cal",
    of: (have: string, need: string) => `${have} de ${need}`,
    short: (missing: string) => (missing === "1" ? `Falta ${missing}` : `Falten ${missing}`),
    missing: "Falta",
    expired: "Caducat",
    expiresIn: (days: string, count: number) => (count === 0 ? "Caduca avui" : `D’aquí a ${days} ${count === 1 ? "dia" : "dies"}`),
    until: (day: string) => `vigent fins al ${day}`,
  },
};
