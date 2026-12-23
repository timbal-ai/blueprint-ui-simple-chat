import { ApprovalRequest } from "@/stacks/ui/approval-request";
import { CreditCard } from "@/house/icons";

export default function ApprovalRequestSample() {
  return (
    <ApprovalRequest
      overline="Billing agent wants to"
      title="Refund Harlow & Finch"
      description="The customer was charged twice for the March invoice. This sends the second charge back to the card on file."
      risk="low"
      expiry="Expires in 9 min"
      icon={<CreditCard />}
      details={[
        { label: "Tool", value: "payments.refund", mono: true },
        { label: "Customer", value: "Harlow & Finch Ltd" },
        { label: "Amount", value: "$248.00" },
        { label: "Invoice", value: "INV-20418 · Mar 3, 2026" },
      ]}
    />
  );
}
