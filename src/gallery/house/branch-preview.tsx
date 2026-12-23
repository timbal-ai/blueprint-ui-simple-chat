import { BranchPreview } from "@/house/usage/branch-preview";

export default function Sample() {
  return (
    <BranchPreview
      label="First delivery"
      className="mx-auto max-w-lg"
      steps={[
        {
          id: "score",
          label: "How was your delivery?",
          options: [
            { value: "1", label: "1 · Poor", next: "issue" },
            { value: "2", label: "2 · Fair", next: "issue" },
            { value: "3", label: "3 · Fine", next: "improve" },
            { value: "4", label: "4 · Good", next: "highlight" },
            { value: "5", label: "5 · Excellent", next: "highlight" },
          ],
        },
        {
          id: "issue",
          label: "What went wrong?",
          options: [
            { value: "late", label: "Late arrival" },
            { value: "damage", label: "Damaged parcel" },
          ],
        },
        {
          id: "improve",
          label: "What could we improve?",
          options: [
            { value: "tracking", label: "Tracking" },
            { value: "slots", label: "Delivery windows" },
          ],
        },
        {
          id: "highlight",
          label: "What stood out?",
          options: [
            { value: "speed", label: "Fast delivery" },
            { value: "care", label: "Careful handling" },
          ],
        },
      ]}
    />
  );
}
