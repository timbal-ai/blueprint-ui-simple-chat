import { config } from "@/app/config";
import type { ListFigure } from "@/house/figures/list-figures";
import { addDays, dayMonth, daysBetween, LOCALE, money, num, time, today } from "@/house/format";
import type { StateDef } from "@/house/state/define";

/** An order of an invented shop, for the shelf's orders screen. */
export interface Order {
  id: string;
  at: string;
  customer: string | null;
  channel: string;
  total: number;
  items: number;
  payment: "paid" | "pending" | "refunded";
  preparation: "prepared" | "unprepared" | "pickup";
  delivery: "added" | "transit" | "out" | "delivered" | "failed" | null;
  method: string;
  /** Something to know before acting on it. */
  flag?: string;
  preparedAt?: string;
  deliveredAt?: string;
  refundedAt?: string;
}

const es = config.locale === "es";
export const say = (spanish: string, english: string) => (es ? spanish : english);

export const PAYMENT: Record<Order["payment"], StateDef> = {
  paid: { label: say("Pagado", "Paid"), tone: "neutral" },
  pending: { label: say("Pago pendiente", "Payment pending"), tone: "orange", progress: "none" },
  refunded: { label: say("Reembolsado", "Refunded"), tone: "neutral" },
};
export const PREPARATION: Record<Order["preparation"], StateDef> = {
  prepared: { label: say("Preparado", "Fulfilled"), tone: "neutral" },
  unprepared: { label: say("No preparado", "Unfulfilled"), tone: "warning" },
  pickup: { label: say("Listo para retiro", "Ready for pickup"), tone: "info", emphasis: "filled" },
};
export const DELIVERY: Record<NonNullable<Order["delivery"]>, StateDef> = {
  added: { label: say("Seguimiento añadido", "Tracking added"), tone: "neutral", progress: "partial" },
  transit: { label: say("En tránsito", "In transit"), tone: "info", emphasis: "filled" },
  out: { label: say("En reparto", "Out for delivery"), tone: "info", emphasis: "filled" },
  delivered: { label: say("Entregado", "Delivered"), tone: "neutral" },
  failed: { label: say("Entrega fallida", "Delivery failed"), tone: "orange", progress: "complete" },
};

/** What still needs someone: to be paid, packed or handed over. */
export const needsWork = (order: Order) => order.payment === "pending" || order.preparation !== "prepared";

const dayOf = (iso: string) => today(new Date(iso));
const WEEKDAY = new Intl.DateTimeFormat(LOCALE, { weekday: "long", timeZone: "UTC" });

/** "Today at 12:36 PM", "Sunday at …" within the week, then "Dec 11 at …". */
export function orderDate(iso: string): string {
  const day = dayOf(iso);
  const back = daysBetween(day, today());
  const name = back === 0 ? say("Hoy", "Today") : back === 1 ? say("Ayer", "Yesterday") : back > 1 && back < 7 ? WEEKDAY.format(new Date(`${day}T12:00:00Z`)) : dayMonth(day);
  const hour = time(iso);
  return `${name} ${es ? (/^1:/.test(hour) ? "a la" : "a las") : "at"} ${hour}`;
}

export const itemsLabel = (count: number) => `${num(count)} ${count === 1 ? say("artículo", "item") : say("artículos", "items")}`;

/* ── The shop's last two months, invented ── */

const FIRST = ["Marta", "Iván", "Lucía", "Hugo", "Nerea", "Bruno", "Aitana", "Óscar", "Clara", "Rubén", "Inés", "Dario", "Elsa", "Martín", "Noelia", "Gael", "Vera"];
const LAST = ["Olmedo Rey", "Castaño", "Ferrer Luna", "Quiroga", "Salvat", "Montes Vidal", "Arrieta", "Belmonte", "Peñalver Gil", "Roca", "Zamora", "Lerma Sanz", "Taboada"];
const PRICES = [59, 45, 319, 79, 239, 44, 49.95, 75, 160.9, 449, 149, 389, 69.95, 54, 27, 47, 89.95, 32.95, 64];
const GAPS = [1.2, 1.4, 11, 4.5, 3, 7, 4, 2, 9, 5, 2.5, 8, 6.5];
const HOUR = 3_600_000;

function history(): Order[] {
  const now = Date.now();
  const orders: Order[] = [];
  let hours = 0.7;
  for (let index = 0; hours < 60 * 24; index += 1) {
    const at = now - hours * HOUR;
    const after = (wait: number) => (hours > wait ? new Date(at + wait * HOUR).toISOString() : undefined);
    const pickup = index === 47;
    const unprepared = index === 17 || index === 31;
    const refunded = index % 23 === 9;
    const failed = index === 39 || index === 45;
    const items = index % 8 === 0 && index ? 3 : index % 13 === 5 ? 2 : 1;
    const preparedAt = pickup || unprepared ? undefined : after(0.4 + (index % 4) * 0.2);
    const deliveredAt = preparedAt && !failed && index % 9 !== 4 ? after(52 + (index % 5) * 9) : undefined;
    orders.push({
      id: String(1159 - index),
      at: new Date(at).toISOString(),
      customer: `${FIRST[(index * 5) % FIRST.length]} ${LAST[(index * 7) % LAST.length]}`,
      channel: "Online Store",
      total: PRICES[index % PRICES.length],
      items,
      payment: refunded ? "refunded" : "paid",
      preparation: pickup ? "pickup" : preparedAt ? "prepared" : "unprepared",
      delivery: !preparedAt || index % 9 === 4 ? null : failed ? "failed" : deliveredAt ? "delivered" : index % 5 === 1 ? "added" : hours > 40 ? "out" : "transit",
      method: pickup ? say("Recogida en tienda", "Store pickup") : index % 6 === 2 ? say("Envío exprés", "Express") : say("Envío estándar", "Standard"),
      flag: index === 40 ? say("Riesgo de fraude medio: revísalo antes de enviar", "Medium fraud risk: review it before shipping") : undefined,
      preparedAt,
      deliveredAt,
      refundedAt: refunded ? after(30) : undefined,
    });
    hours += GAPS[index % GAPS.length];
    // The shop sleeps: nobody orders between one and eight.
    const hour = new Date(now - hours * HOUR).getHours();
    if (hour >= 1 && hour < 8) hours += hour + 0.4;
  }
  return orders;
}

export const ORDERS: Order[] = history();

/** A new order with nothing in it yet, numbered after the last one. */
export function draftOrder(orders: Order[]): Order {
  const last = Math.max(0, ...orders.map((order) => Number(order.id) || 0));
  return {
    id: String(last + 1), at: new Date().toISOString(), customer: null, channel: say("Pedido manual", "Draft order"),
    total: 0, items: 0, payment: "pending", preparation: "unprepared", delivery: null, method: "—",
  };
}

/* ── The figures ── */

export const PERIODS = [
  { value: "1", label: say("Hoy", "Today") },
  { value: "7", label: say("Últimos 7 días", "Last 7 days") },
  { value: "30", label: say("Últimos 30 días", "Last 30 days") },
];

type Moment = "at" | "preparedAt" | "deliveredAt" | "refundedAt";

/** The figures of the last `days`, each against the same stretch before it. Today goes by the hour, up to this same hour of yesterday. */
export function orderFigures(orders: Order[], days: number): ListFigure[] {
  const now = Date.now();
  const start = addDays(today(), 1 - days);
  const hourOf = (instant: number) => Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: config.timeZone }).format(instant));
  const slots = days === 1 ? 24 : days;
  const read = (moment: Moment, amount: (order: Order) => number) => {
    const series = Array.from({ length: slots }, () => 0);
    const before = Array.from({ length: slots }, () => 0);
    let total = 0;
    let previous = 0;
    for (const order of orders) {
      const iso = order[moment];
      if (!iso) continue;
      const instant = Date.parse(iso);
      const offset = daysBetween(start, dayOf(iso));
      const current = offset >= 0;
      if (offset < -days || offset >= days) continue;
      const slot = days === 1 ? hourOf(instant) : current ? offset : offset + days;
      (current ? series : before)[slot] += amount(order);
      if (current) total += amount(order);
      else if (instant <= now - days * 24 * HOUR) previous += amount(order);
    }
    const seen = days === 1 ? hourOf(now) : slots - 1;
    return {
      total,
      change: previous > 0 ? total / previous - 1 : null,
      spark: series.map((value, index) => (index <= seen ? value : null)),
      before,
    };
  };
  const figure = (label: string, title: string, hint: string, moment: Moment, amount: (order: Order) => number, extra: Partial<ListFigure> = {}): ListFigure => {
    const { total, ...rest } = read(moment, amount);
    return { label, hintTitle: title, hint, value: moment === "refundedAt" ? money(total) : num(total), ...rest, ...extra };
  };
  return [
    figure(say("Pedidos", "Orders"), say("Pedidos a lo largo del tiempo", "Orders over time"), say("Número de pedidos recibidos", "Number of orders received"), "at", () => 1),
    figure(say("Artículos pedidos", "Items ordered"), say("Artículos pedidos a lo largo del tiempo", "Items ordered over time"), say("Número de artículos pedidos, sin incluir la cantidad revertida", "Number of items ordered, not counting those returned"), "at", (order) => (order.payment === "refunded" ? 0 : order.items)),
    figure(say("Reversiones de ventas", "Sales reversals"), say("Reversiones de ventas a lo largo del tiempo", "Sales reversals over time"), say("Importe devuelto a los clientes", "Amount returned to customers"), "refundedAt", (order) => order.total, { higherIsBetter: false }),
    figure(say("Pedidos preparados", "Orders fulfilled"), say("Pedidos preparados a lo largo del tiempo", "Orders fulfilled over time"), say("Pedidos que salieron del almacén", "Orders that left the warehouse"), "preparedAt", () => 1),
    figure(say("Pedidos entregados", "Orders delivered"), say("Pedidos entregados a lo largo del tiempo", "Orders delivered over time"), say("Pedidos que llegaron a su cliente", "Orders that reached the customer"), "deliveredAt", () => 1),
  ];
}
