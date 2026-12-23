import { useState } from "react";

import { durations, estimate, quote, services } from "@/gallery/screens/quote-data";
import { AmountBreakdown } from "@/house/figures/amount-breakdown";
import { pct } from "@/house/format";
import { Combobox } from "@/stacks/ui/combobox";
import { Select } from "@/house/controls/select";

/** A service estimate. All changes affect this draft only. */
export default function QuoteAmounts() {
  const [service, setService] = useState("");
  const [hours, setHours] = useState("4");
  const [discounted, setDiscounted] = useState(false);
  const [review, setReview] = useState(false);
  const { subtotal, discount, extra, tax, basis, taxRate } = estimate(service, hours, discounted, review);
  const empty = !service;

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-3xl flex-col gap-6">
      <div className="grid min-w-0 gap-4 @md/page:grid-cols-2">
        <Select
          label={quote.service}
          placeholder={quote.choose}
          options={[{ value: "", label: quote.choose }, ...services]}
          value={service}
          onValueChange={(value) => {
            setService(value);
            if (!value) { setDiscounted(false); setReview(false); }
          }}
        />
        <Combobox label={quote.hours} options={durations} value={hours} onValueChange={setHours} />
      </div>
      <AmountBreakdown
        title={quote.heading}
        lines={[
          { id: "time", label: "Subtotal", amountMinor: subtotal, detail: basis },
          {
            id: "discount", label: discounted ? quote.removeDiscount : quote.addDiscount,
            amountMinor: discount, detail: discounted ? pct(0.1) : undefined,
            unavailable: empty, onAction: () => setDiscounted(!discounted),
          },
          {
            id: "review", label: review ? quote.removeReview : quote.addReview,
            amountMinor: extra, detail: review ? durations[0].label : undefined,
            unavailable: empty, onAction: () => setReview(!review),
          },
          { id: "tax", label: quote.tax, amountMinor: tax, detail: taxRate, hint: quote.taxHint, unavailable: empty },
        ]}
        totalLabel="Total"
        footer={empty ? quote.empty : quote.terms}
      />
    </div>
  );
}
