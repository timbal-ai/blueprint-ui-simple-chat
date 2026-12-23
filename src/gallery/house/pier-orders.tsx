import { addDays, dayMonth, time, today } from "@/house/format";
import type { Purchase } from "@/house/stock/orders";
import { HARTFORD, TRIPS } from "./route-map-data";
import { StudioPrint } from "./commerce-art";

export function PierOrders() {
  const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
  const carriers = ["Metro Bike", "Post North", "Union Freight"];
  const rows: Purchase[] = [
    "Rita Cao",
    "Lily Holt",
    "Anwar Voss",
    "Léon Rose",
    "Mia Tang",
    "Isabel Thomas",
    "June Wells",
    "Ruth Torres",
    "Noa Campos",
    "Sol Bird",
    "Erik Lin",
    "Emil Sato",
    "Uma Bay",
    "Jules Klein",
  ].map((customer, i) => {
    const stage = ([0, 0, 1, 1, 0, 3, 2, 2, 2, 4, 4, 4, 4, 4] as const)[i];
    const placed = `${days[[6, 6, 6, 5, 5, 4, 4, 4, 3, 3, 2, 1, 1, 0][i]]}T${i % 2 ? "12" : "17"}:26:00Z`;
    const carrier = carriers[i % 3];
    const id = `P-${8532 - i}`;
    const route = TRIPS[[1, 0, 2][i % 3]];
    return {
      id,
      customer,
      origin: route.from ?? route.label,
      address: `${27 + i} Clock Street, ${route.to}, CT`,
      carrier,
      service: i % 2 ? "Priority · 2 days" : "Economy · 4 days",
      placed,
      channel: "Pier Studio",
      payment: `Debit • ${3276 + i * 13}`,
      stage,
      tracking: stage >= 2 ? `PX 409 ${83524 - i}` : undefined,
      eta:
        stage === 3
          ? "Today · 11–15"
          : `${stage === 4 ? "Delivered" : "Due"} ${dayMonth(addDays(placed.slice(0, 10), i % 2 ? 2 : 4))}`,
      shipping: i % 2 ? 650 : 0,
      basisPoints: 725,
      coupon: i % 3 === 0 ? { code: "PIER15", percent: 15 } : undefined,
      note:
        stage < 2
          ? i % 2
            ? { text: "Please wait until I confirm the new studio address.", action: "hold", active: false }
            : { text: "This print is a surprise. Please send a receipt without amounts.", action: "gift", active: false }
          : undefined,
      map: { label: route.to ?? id, geography: HARTFORD, routes: [{ ...route, label: id, trip: undefined }] },
      items: ["High tide", "Night ferry", "Blue hour"].slice(0, 3 - (i % 3)).map((label, j) => ({
        label,
        id: String(j),
        price: [4200, 3200, 5900][j],
        quantity: j === i % 2 ? 2 : 1,
        detail: "Oak frame · A3",
        image: <StudioPrint variant={j} />,
      })),
      events: [
        "Order received",
        "Payment settled",
        stage < 2 ? "Instructions added" : "Packed",
        "Collected",
        "With courier",
        "Delivered",
      ]
        .slice(0, Math.max(3, stage + 2))
        .map((title, j) => ({
          id: String(j),
          kind:
            j === 0
              ? ("order" as const)
              : j === 1
                ? ("payment" as const)
                : j === 2 && stage < 2
                  ? ("note" as const)
                  : ("delivery" as const),
          title,
          time: `${dayMonth(placed)} · ${time(new Date(Date.parse(placed) + j * 1500000).toISOString())}`,
          location: j > 3 ? route.to : route.from,
        }))
        .reverse(),
    };
  });
  return { days, rows, carriers };
}
