import { RedactionPreview } from "@/house/files/redaction-preview";

const text =
  "Ada Vale (ada@example.org) asked to reroute the prints from order P-781 to the waterfront depot. Please hold the parcel for pickup until Friday and confirm the new collection window by email.";
const ranges = [
  ["ada@example.org", "Email address"],
  ["P-781", "Order ID"],
  ["Ada Vale", "Full name"],
].map(([value, label], i) => ({
  start: text.indexOf(value),
  end: text.indexOf(value) + value.length,
  label,
  required: i < 2,
  replacement: `[${label} hidden]`,
}));
export default function RedactionSample() {
  return (
    <RedactionPreview
      label="Shipping request"
      subtitle="Case 862 · Copy for the courier"
      source="Dispatch desk · Ivo Bell · 12 May 2026"
      text={text}
      ranges={ranges}
      startClear
    />
  );
}
