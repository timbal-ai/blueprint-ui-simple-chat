import { OperationHistory } from "@/house/delivery/operation-history";
import { dayMonth, today } from "@/house/format";

export default function OperationSample() {
  const date = today();
  return (
    <OperationHistory
      label="Today’s deploys"
      summary="8 releases · 4 live runs"
      detail={`${dayMonth(date)} · latest first`}
      limit={7}
      sameDay
      items={[
        {
          id: "1",
          revision: "index/v2",
          at: `${date}T08:10:00Z`,
          label: "Refresh search index",
          reference: "cb719ad",
          author: "Mara Vélez",
          place: "Staging",
          durationMs: 82000,
          status: "done",
        },
        {
          id: "2",
          revision: "4.7 · 10%",
          at: `${date}T08:25:00Z`,
          label: "Cache product photos",
          reference: "aa276ed",
          author: "Leo Soto",
          place: "Production",
          durationMs: 214000,
          status: "failed",
        },
        {
          id: "3",
          revision: "4.6 · 100%",
          at: `${date}T08:31:00Z`,
          label: "Restore image proxy",
          reference: "756c9be",
          author: "Leo Soto",
          place: "Production",
          durationMs: 45000,
          status: "reversed",
        },
        {
          id: "4",
          revision: "4.8 · 10%",
          at: `${date}T09:05:00Z`,
          label: "Raise thumbnail timeout",
          reference: "714eafe",
          author: "Iria Gil",
          place: "Production",
          durationMs: 141000,
          status: "done",
        },
        {
          id: "5",
          at: `${date}T09:50:00Z`,
          label: "Sign image URLs",
          reference: "c12ffbd",
          author: "Iria Gil",
          place: "Production",
          revision: "4.9 · 40%",
          durationMs: 138000,
          status: "done",
        },
        {
          id: "6",
          at: `${date}T10:30:00Z`,
          label: "Group search facets",
          reference: "fd2a02b",
          author: "Mara Vélez",
          place: "Staging",
          revision: "search/groups",
          durationMs: 92000,
          status: "done",
        },
        {
          id: "7",
          at: `${date}T11:08:00Z`,
          label: "Remove stale prices",
          reference: "ef31a11",
          author: "Otto Ren",
          place: "Staging",
          revision: "cache/prices",
          durationMs: 115000,
          status: "done",
        },
        {
          id: "8",
          at: `${date}T11:26:00Z`,
          label: "Fix barcode scanning",
          reference: "ac39efe",
          author: "Luna Arias",
          place: "Staging",
          revision: "scan/angle",
          durationMs: 126000,
          status: "done",
        },
      ]}
    />
  );
}
