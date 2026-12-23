import { LinkedTrends } from "@/house/usage/linked-trends";

const hours = [610, 580, 610, 590, 540, 530, 550, 630, 700, 780, 830, 720, 750, 820, 1050, 1110, 890, 760, 680, 710, 630, 670, 690, 640];
export default function Sample() {
  return (
    <LinkedTrends
      label="Response time"
      primary="p95"
      secondary="First token"
      target={900}
      unit="ms"
      className="mx-auto max-w-3xl"
      readings={hours.map((current, i) => ({
        current,
        at: `2026-12-20T${String(i).padStart(2, "0")}:00:00`,
        prior: Math.round(460 + hours[(i + 3) % 24] * 0.3),
        secondary: Math.round(current * 0.2 + (i % 4) * 10),
      }))}
    />
  );
}
