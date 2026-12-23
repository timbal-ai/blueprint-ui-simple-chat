import { config } from "@/app/config";
import { minorCurrency, num, pct } from "@/house/format";
import type { PickOption } from "@/house/menu/pick-or-create";

const es = config.locale === "es";
export const quote = {
  contact: es ? "Detalles de contacto" : "Contact details",
  search: es ? "Busca o crea un cliente" : "Search or create a client",
  create: es ? "Crear un cliente nuevo" : "Create a new client",
  client: es ? "Nombre del estudio" : "Studio name",
  add: es ? "Añadir al borrador" : "Add to draft",
  added: es ? "Cliente añadido al borrador" : "Client added to draft",
  duplicate: es ? "Este estudio ya existe." : "This studio already exists.",
  ref: es ? "Referencia del proyecto" : "Project reference",
  service: es ? "Servicio" : "Service",
  choose: es ? "Elige un servicio" : "Choose a service",
  hours: es ? "Horas estimadas" : "Estimated hours",
  notes: es ? "Notas internas" : "Internal notes",
  noteHint: es ? "Alcance y entregables" : "Scope and deliverables",
  heading: es ? "Importe" : "Amount",
  addDiscount: es ? "Añadir descuento" : "Add discount",
  removeDiscount: es ? "Quitar descuento" : "Remove discount",
  addReview: es ? "Añadir una revisión" : "Add a review",
  removeReview: es ? "Quitar la revisión" : "Remove review",
  tax: es ? "Impuesto estimado" : "Estimated tax",
  taxHint: es ? "Sobre los servicios y la revisión, una vez descontada la bonificación." : "Applied to services and review after the discount.",
  pending: es ? "No calculado" : "Not calculated",
  empty: es ? "Elige un servicio para calcular el total." : "Choose a service to calculate the total.",
  terms: es ? "Presupuesto válido durante 30 días." : "Quote valid for 30 days.",
};

// Fictional studio aliases only. A row with a single line has no description.
export const clients: PickOption[] = [
  { value: "a", label: "archivo@acanto.example" },
  { value: "b", label: "brief@bruma.example" },
  { value: "c", label: "citas@cobalto.example" },
  { value: "d", label: "Dársena 04", description: "taller@darsena.example" },
  { value: "e", label: "equipo@escala.example" },
  { value: "f", label: "foco@foco.example" },
  { value: "g", label: "Gris Norte", description: "hola@gris-norte.example" },
  { value: "h", label: "hola@hilo.example" },
  { value: "i", label: "Índigo 72", description: "estudio@indigo.example" },
  { value: "j", label: "juntas@junco.example" },
  { value: "k", label: "K-24 · Laboratorio de iluminación y producción de escenografías", description: "coordinacion-de-proyectos@taller-de-escenografias.example" },
];

export const services = [
  { value: "audit", label: es ? "Revisión de planos" : "Plan review", rate: 75 },
  { value: "model", label: es ? "Modelado" : "Modelling", rate: 90 },
  { value: "survey", label: es ? "Visita técnica" : "Site visit", rate: 105 },
];
export const durations = [1, 2, 3, 4, 6, 8, 12, 16].map((h) => ({ value: String(h), label: `${num(h)} h` }));
const { unit, format } = minorCurrency();

export function estimate(service: string, hours: string, discounted: boolean, review: boolean) {
  const rate = (services.find((item) => item.value === service)?.rate ?? 0) * unit;
  const subtotal = rate * Number(hours);
  const discount = discounted ? -Math.round(subtotal / 10) : 0;
  const extra = review ? rate : 0;
  const tax = rate ? Math.round(((subtotal + discount + extra) * 21) / 100) : null;
  return {
    subtotal, discount, extra, tax,
    basis: rate ? `${num(hours)} h × ${format(rate)}` : undefined,
    taxRate: rate ? pct(0.21) : quote.pending,
  };
}
