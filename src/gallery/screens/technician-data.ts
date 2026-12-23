import { addDays, today } from "@/house/format";
import type { ActivityEvent } from "@/house/record/activity-timeline-model";
import type { DocumentRow } from "@/house/record/document-list-model";

export const TECHNICIAN_PATH = "/gallery/screens/technician";
export const TECHNICIAN_API = "/api/gallery/technicians/t-104";
export const renewPath = (doc: Pick<DocumentRow, "id">) => `${TECHNICIAN_PATH}/documents/${encodeURIComponent(doc.id)}/renew`;

/** A lift engineer's record at a maintenance company, invented for the shelf's record screen. */
export interface Technician {
  id: string;
  name: string;
  role: string;
  documents: DocumentRow[];
  events: ActivityEvent[];
}

const day = (offset: number) => addDays(today(), offset);
const at = (offset: number, clock: string) => `${day(offset)}T${clock}:00`;

export const TECHNICIAN: Technician = {
  id: "t-104",
  name: "Rosa Medina",
  role: "Lift engineer · East region",
  documents: [
    { id: "contract", name: "Employment contract", kind: "Contract", updated: day(-640) },
    { id: "lift-card", name: "Lift engineer card", kind: "Licence", updated: day(-1080), expires: day(-12) },
    { id: "height", name: "Working at height", kind: "Certificate", updated: day(-700), expires: day(16) },
    { id: "electrical", name: "Electrical safety, low voltage", kind: "Certificate", updated: day(-200), expires: day(530) },
    { id: "first-aid", name: "First aid at work", kind: "Certificate", updated: day(-90), expires: day(1000) },
  ],
  events: [
    { id: "e5", at: at(0, "08:40"), kind: "alert", title: "Lift engineer card expired", body: "Kept off lift work until it is renewed" },
    { id: "e4", at: at(-1, "15:10"), kind: "call", title: "Called about the renewal course", who: "Jonas Weir", body: "Places left on 12 January" },
    { id: "e3", at: at(-9, "09:30"), kind: "change", title: "Moved to the East region", who: "Jonas Weir" },
    { id: "e2", at: at(-90, "11:00"), kind: "file", title: "First aid certificate added", who: "Rosa Medina", files: [{ name: "first-aid.pdf", meta: "210 KB" }] },
    { id: "e1", at: day(-640), kind: "done", title: "Joined as lift engineer" },
  ],
};
