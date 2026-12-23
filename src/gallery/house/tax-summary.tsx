import { TaxSummary } from "@/house/money/tax-summary";

export default function TaxSample() {
  return <TaxSummary className="mx-auto w-full max-w-md" label="Tax estimate · 2026"
    income={8645000} withheld={1010000} standard={1550000} itemized={1970000}
    brackets={[{ through: 1200000, bps: 1000 }, { through: 4900000, bps: 1200 }, { through: null, bps: 2200 }]} />;
}
