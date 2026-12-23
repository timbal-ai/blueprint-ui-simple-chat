import { minorCurrency } from "@/house/format";
import { toast } from "@/house/controls/toast";
import { ReceiptPolicyReview } from "@/house/money/receipt-policy-review";
import { useState } from "react";
export default function ReceiptPolicyReviewSample() {
  const [approved, set] = useState(false);
  return (
    <ReceiptPolicyReview
      receipt={{
        merchant: "Oriole Kitchen",
        address: "72 Vine Lane, Bristol",
        employee: "Emil Ros · Field operations · 14 April",
        details: "Lunch during site inspection · Table 4",
        payment: "Personal debit • 6705",
      }}
      approved={approved}
      label="Lunch · R-284"
      rows={[
        {
          id: "a",
          label: "Set menu",
          amount: 2385,
          description: "Soup and roast vegetables",
          category: "work",
          policy: "Field meal within daily allowance.",
        },
        {
          id: "b",
          label: "Sparkling water",
          amount: 315,
          description: "750 ml",
          category: "work",
          policy: "Non-alcoholic drink with meal.",
        },
        {
          id: "c",
          label: "Gift box",
          amount: 1029,
          description: "Chocolate assortment",
          policy: "Client gifts require a hospitality exception.",
        },
      ]}
      onApprove={({ business }) => {
        set(true);
        toast.success(minorCurrency().format(business) + " approved");
      }}
    />
  );
}
