import { OperationHistory } from "@/house/delivery/operation-history";
import { today } from "@/house/format";

export default function OperationSample() {
  const date = today();
  return (
    <OperationHistory label="Today’s deploys" className="mx-auto w-full max-w-2xl" sameDay items={[
      { id: "1", at: `${date}T08:10:00Z`, label: "Refresh search index", reference: "cb719ad", author: "Mara Vélez", place: "Staging", durationMs: 82000, status: "done" },
      { id: "2", at: `${date}T08:25:00Z`, label: "Cache product photos", reference: "aa276ed", author: "Leo Soto", place: "Production", durationMs: 214000, status: "failed" },
      { id: "3", at: `${date}T08:31:00Z`, label: "Restore image proxy", reference: "756c9be", author: "Leo Soto", place: "Production", durationMs: 45000, status: "reversed" },
      { id: "4", at: `${date}T09:05:00Z`, label: "Raise thumbnail timeout", reference: "714eafe", author: "Iria Gil", place: "Production", durationMs: 141000, status: "done" },
    ]} />
  );
}
