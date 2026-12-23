import { useState } from "react";
import { AccessRequests, type AccessRequest } from "@/house/list/access-requests";
import { team } from "./people-data";
export default function ReviewSample() {
  const [rows, set] = useState<AccessRequest[]>(() =>
    [
      "I need to correct the proofs before the print run.",
      "I’m joining the exhibition crew through May.",
      "I need to reconcile the supplier statements.",
      "Can I review proofs for the night shift?",
      "The courier rota changed. I’ll cover Friday.",
      "I’m making the signage for the west hall.",
      "Our budget is ready to review.",
      "We need a second layout check.",
      "The archive has last year’s rate sheets.",
    ].map((reason, i) => ({
      reason,
      name: team[i + 1],
      scope: ["Print desk", "Spring fair", "Studio", "Archives"][i % 4],
      seat: i % 3 === 1,
      id: String(i),
      at: new Date(Date.now() - (i + 1) ** 3 * 1200000).toISOString(),
      from: i % 3 === 1 ? undefined : "Reader",
      role: i === 2 ? "Administrator" : "Contributor",
      warning: i === 2 ? "Card access" : undefined,
      decision: i < 5 ? undefined : i === 7 ? "declined" : "approved",
      reviewer: i >= 5 ? team[0] : undefined,
    })),
  );
  return (
    <AccessRequests
      requests={rows}
      used={16 + rows.filter((r) => r.seat && r.decision === "approved").length}
      seats={17}
      expiresIn={10}
      onDecide={(row, grant) =>
        set((old) =>
          old.map((r) => (r.id === row.id ? { ...r, decision: grant ? "approved" : "declined", reviewer: team[0] } : r)),
        )
      }
    />
  );
}
