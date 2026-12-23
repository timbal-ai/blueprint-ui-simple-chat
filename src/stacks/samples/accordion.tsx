import { useState } from "react";

import { Accordion, type AccordionItem } from "@/stacks/ui/accordion";

const QUESTIONS: AccordionItem[] = [
  {
    value: "trial",
    title: "How long is the free trial?",
    content: "14 days on any plan, with every feature unlocked. No card is needed until you decide to stay.",
  },
  {
    value: "plans",
    title: "Can I change plans later?",
    content: "Yes. Upgrades apply right away and are prorated; downgrades start on your next billing date.",
  },
  {
    value: "refunds",
    title: "Do you offer refunds?",
    content: "Annual plans are refunded in full within 30 days. Monthly plans can be cancelled any time and run to the end of the period.",
  },
  {
    value: "invoices",
    title: "Where do I find my invoices?",
    content: "Under Settings, then Billing. Each invoice is also emailed to the billing contact as a PDF.",
  },
];

export default function AccordionSample() {
  // The open items, by value. With the default type="single" it holds one at most.
  const [open, setOpen] = useState(["trial"]);
  return (
    <div className="w-full max-w-xl">
      <Accordion variant="contained" items={QUESTIONS} value={open} onValueChange={setOpen} />
    </div>
  );
}
