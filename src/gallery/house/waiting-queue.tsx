import { WaitingQueue } from "@/house/delivery/waiting-queue";

export default function WaitingSample() {
  return (
    <WaitingQueue className="mx-auto w-full max-w-2xl" label="Your reviews" now="2026-12-23T12:00:00Z" targetMinutes={480}
      items={[
        { id: "216", label: "Prevent duplicate receipts", detail: "PR 216 · Ema Reva · billing", at: "2026-12-23T10:18:00Z" },
        { id: "208", label: "Stream large exports", detail: "PR 208 · Pau Mes · reports", at: "2026-12-22T21:20:00Z" },
        { id: "213", label: "Retry expired uploads", detail: "PR 213 · Aina Rey · storage", at: "2026-12-23T05:40:00Z" },
        { id: "219", label: "Keep filters on return", detail: "PR 219 · Max Lino · web", at: "2026-12-23T11:15:00Z" },
      ]}
      pace={{ label: "Team · last 7 days", value: "48 reviews · 3 h median wait", history: [4, 6, 5, 9, 6, 8, 10] }}
    />
  );
}
