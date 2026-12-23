import type { ReadyWords } from "./ready-en";

/** The words of the house's ready-made compositions, in Spanish (`config.locale: "es"`). */
export const readyEs: ReadyWords = {
  pay: {
    net: "Líquido a percibir",
    gross: "Total devengado",
    taken: "Total a deducir",
    earnings: "Devengos",
    deductions: "Deducciones",
    employer: "A cargo de la empresa",
    cost: (total: string) => `${total} de coste total`,
    changed: "Cambia",
    moved: (change: string) => `${change} sobre el anterior`,
    period: "Periodo",
    paid: "Pagada el",
    method: "Forma de pago",
  },
  activity: {
    yesterday: "Ayer",
    note: "Nota",
    notePlaceholder: "Deja una nota…",
    post: "Publicar",
    nothing: "Todavía no ha pasado nada.",
    more: (hidden: number) => `Ver ${hidden} más`,
    less: "Ver menos",
  },
  documents: {
    none: "Todavía no hay documentos.",
    updated: (day: string) => `subido el ${day}`,
    expired: (day: string) => `Caducó el ${day}`,
    expiresToday: "Caduca hoy",
    expiresIn: (days: string, count: number) => `Caduca en ${days} ${count === 1 ? "día" : "días"}`,
    until: (day: string) => `Vigente hasta el ${day}`,
  },
  checklist: {
    other: "Otras tareas",
    of: (done: string, total: string) => (total === "1" ? `${done} de 1 hecha` : `${done} de ${total} hechas`),
    due: (day: string) => `Hasta el ${day}`,
    late: (day: string) => `Vencida el ${day}`,
  },
  queue: {
    overdue: "Fuera de plazo",
    waiting: "Por decidir",
    decided: "Decididas",
    clear: "No hay nada por decidir",
    clearText: "Las solicitudes nuevas llegan aquí, la más antigua primero.",
  },
  cover: {
    nobody: "Nadie",
    notNeeded: "No hace falta",
    of: (have: string, need: string) => `${have} de ${need}`,
    short: (missing: string) => (missing === "1" ? `Falta ${missing}` : `Faltan ${missing}`),
    missing: "Falta",
    expired: "Caducado",
    expiresIn: (days: string, count: number) => (count === 0 ? "Caduca hoy" : `En ${days} ${count === 1 ? "día" : "días"}`),
    until: (day: string) => `vigente hasta el ${day}`,
  },
};
