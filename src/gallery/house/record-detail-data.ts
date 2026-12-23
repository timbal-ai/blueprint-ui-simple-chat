import type { SampleState } from "../sample-states";
import { addDays, today } from "@/house/format";

export interface RequestLine {
  id: string;
  label: string;
  qty: number;
  price: number;
}

export interface PurchaseRequest {
  id: string;
  title: string;
  requester: string;
  vendor: string;
  team: string;
  requested: string;
  neededBy: string;
  state: SampleState;
  lines: RequestLine[];
}

const now = today();

/** Six purchase requests of a studio, the newest first. */
export const REQUESTS: PurchaseRequest[] = [
  {
    id: "PR-318",
    title: "Two studio monitors",
    requester: "Ines Varga",
    vendor: "Osk Works",
    team: "Design",
    requested: addDays(now, -2),
    neededBy: addDays(now, 12),
    state: "waiting",
    lines: [
      { id: "monitor", label: "27-inch reference monitor", qty: 2, price: 890 },
      { id: "arm", label: "Dual monitor arm", qty: 1, price: 240 },
      { id: "cable", label: "USB-C cable, 2 m", qty: 2, price: 35 },
    ],
  },
  {
    id: "PR-317",
    title: "Paper stock for the Fernbrook catalogue",
    requester: "Jun Park",
    vendor: "Harrow Press",
    team: "Print",
    requested: addDays(now, -4),
    neededBy: addDays(now, 3),
    state: "waiting",
    lines: [
      { id: "cover", label: "Cover board, 350 gsm", qty: 400, price: 1.8 },
      { id: "text", label: "Uncoated text, 120 gsm", qty: 2400, price: 0.42 },
    ],
  },
  {
    id: "PR-316",
    title: "Type licence for the Quillon site",
    requester: "Ines Varga",
    vendor: "Tarn & Vale",
    team: "Design",
    requested: addDays(now, -9),
    neededBy: addDays(now, -1),
    state: "late",
    lines: [{ id: "licence", label: "Web licence, 3 weights", qty: 1, price: 620 }],
  },
  {
    id: "PR-315",
    title: "Lighting kit for the Motion shoot",
    requester: "Tomas Reyes",
    vendor: "Northfield Studio",
    team: "Motion",
    requested: addDays(now, -12),
    neededBy: addDays(now, -6),
    state: "done",
    lines: [
      { id: "panel", label: "LED panel, bi-colour", qty: 2, price: 310 },
      { id: "stand", label: "Light stand", qty: 4, price: 45 },
    ],
  },
  {
    id: "PR-314",
    title: "Sketchbooks and markers",
    requester: "Mara Ellison",
    vendor: "Lumen & Pine",
    team: "Design",
    requested: addDays(now, -15),
    neededBy: addDays(now, -8),
    state: "done",
    lines: [
      { id: "books", label: "A4 sketchbook", qty: 12, price: 14 },
      { id: "markers", label: "Marker set, 24 colours", qty: 4, price: 58 },
    ],
  },
  {
    id: "PR-313",
    title: "Calibration kit",
    requester: "Ines Varga",
    vendor: "Osk Works",
    team: "Design",
    requested: addDays(now, -21),
    neededBy: addDays(now, -14),
    state: "done",
    lines: [{ id: "probe", label: "Colour calibration probe", qty: 1, price: 280 }],
  },
];
