import { RateComparison } from "@/house/usage/rate-comparison";
export default function Sample() {
  return (
    <RateComparison
      label="Evaluation results"
      note="512 checks · December 18, 14:30"
      columns={["r17", "r18"]}
      direction="higher"
      rows={[
        { label: "Source support", first: 0.834, second: 0.862, format: "score" },
        { label: "Intent match", first: 0.902, second: 0.918, format: "score" },
        { label: "Schema fit", first: 0.942, second: 0.957, format: "score" },
        { label: "Unnecessary handoff", first: 0.023, second: 0.018, lower: true },
        { label: "Duplicate replies", first: 0.003, second: 0.003, lower: true },
        {
          label: "Shipping rules",
          first: 29,
          second: 25,
          outOf: 32,
          format: "count",
          failures: [
            "D-34 · Unavailable weekend offered",
            "D-41 · Incorrect island surcharge",
            "D-89 · Missing locker code",
            "D-96 · Express deadline ignored",
          ],
        },
      ]}
    />
  );
}
