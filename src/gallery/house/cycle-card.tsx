import { CycleCard } from "@/house/record/cycle-card";

export default function CycleSample() {
  return <CycleCard label="Checkout · Sprint 18" start="2026-12-14" end="2026-12-27" today="2026-12-23" size="lg"
    history={[0, 2, 5, 6, 12, 12, 12, 16, 18, 24].map((completed, i) => ({
      scope: i < 3 ? 32 : i < 8 ? 36 : 40, completed, inProgress: [4, 5, 8, 10, 8, 8, 8, 11, 12, 9][i],
    }))} />;
}
