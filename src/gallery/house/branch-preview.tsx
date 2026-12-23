import { BranchPreview } from "@/house/usage/branch-preview";

export default function Sample() {
  return (
    <BranchPreview
      label="First delivery · survey rehearsal"
      initial={{ score: "2", issue: "The tracking link showed the depot even after the courier had arrived." }}
      steps={[
        {
          id: "score",
          label: "How was the handoff?",
          options: ["Difficult", "Slow", "Fine", "Good", "Excellent"].map((word, i) => ({
            label: `${i + 1} · ${word}`,
            value: String(i + 1),
            next: i < 3 ? "issue" : "praise",
          })),
        },
        { id: "issue", condition: "Rating 1–3", label: "What could the courier improve?", freeText: true, options: [] },
        { id: "praise", condition: "Rating 4–5", label: "What made the difference?", freeText: true, options: [] },
      ]}
    />
  );
}
