import { useState } from "react";

import { RadioGroup, type RadioOption } from "@/stacks/ui/radio-group";

const PLANS: RadioOption[] = [
  { value: "starter", label: "Starter", description: "3 projects and 1 GB of storage", meta: "Free" },
  { value: "team", label: "Team", description: "Unlimited projects, 50 GB and shared spaces", meta: "$12 per seat" },
  { value: "business", label: "Business", description: "Single sign-on, audit log and priority support", meta: "$29 per seat" },
];

export default function RadioGroupSample() {
  const [plan, setPlan] = useState("team");
  return (
    <div className="w-full max-w-md">
      <RadioGroup
        label="Choose a plan"
        description="Billed monthly. Change or cancel any time."
        layout="cards"
        options={PLANS}
        value={plan}
        onValueChange={setPlan}
      />
    </div>
  );
}
