import { BundleAvailability } from "@/house/stock/bundle-availability";

export default function BundleSample() {
  return (
    <BundleAvailability
      label="Trail repair kit"
      className="max-w-none"
      subtitle="TR-68 · $34.50 · Road series"
      parts={[
        { id: "tube", label: "Inner tube", each: 1, stock: 45 },
        { id: "patch", label: "Rubber patch", each: 4, stock: 94 },
        { id: "lever", label: "Tyre lever", each: 2, stock: 60 },
      ]}
    />
  );
}
