import { minorCurrency } from "@/house/format";
import { toast } from "@/house/controls/toast";
import { ReceiptPolicyReview } from "@/house/money/receipt-policy-review";
export default function ReceiptPolicyReviewSample() {
  return (
    <ReceiptPolicyReview
      className="mx-auto w-full max-w-xl"
      label="Lunch · R-284"
      rows={[
        { id: "a", label: "Set menu", amount: 2385 },
        { id: "b", label: "Sparkling water", amount: 315 },
        { id: "c", label: "Gift box", amount: 1029 },
      ]}
      onApprove={({ business }) => {
        toast.success(minorCurrency().format(business) + " approved");
      }}
    />
  );
}
