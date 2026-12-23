import { useState } from "react";
import { SupportInbox, type SupportMail } from "@/house/assistant/support-inbox";

export default function SupportSample() {
  const [groups, setGroups] = useState<{label:string; messages:SupportMail[]}[]>([
    { label: "Needs a decision", messages: [
      { id: "a", subject: "Cracked shade", reason: "Replacement requested", customer: { name: "Pia Vale", email: "pia@example.org", detail: "Order R-810" },
        body: "The shade arrived with a crack near the rim. Could you send a new one before Friday?",
        messages:[
          {id:"a",role:"customer",speaker:"Pia Vale",at:"2026-12-21T14:12Z",text:"The box arrived dented. What should I check first?"},
          {id:"b",role:"staff",speaker:"Leo Finch",at:"2026-12-21T14:19Z",text:"Please check the glass rim before fitting the shade."},
          {id:"c",role:"customer",speaker:"Pia Vale",at:"2026-12-21T16:03Z",text:"The shade arrived with a crack near the rim. Could you send a new one before Friday?"},
          {id:"d",role:"note",speaker:"Leo Finch",at:"2026-12-21T16:17Z",text:"Two replacements in stock. Photo needed for the courier claim."},
        ],
        draft: "Hi Pia, I’m sorry the shade arrived damaged. Could you send a photo of the rim? I’ll check the fastest replacement option today." },
    ] },
    { label: "Ready to reply", messages: [
      { id: "b", subject: "Saturday pickup", reason: "Hours in the handbook", customer: { name: "Jon Rell", email: "jon@example.org", detail: "Order R-830" },
        body: "Can I pick up my parcel on Saturday?", draft: "Hi Jon, the desk is closed at weekends. We can hold your parcel until Monday." },
    ] },
  ]);
  return <SupportInbox label="Customer mail" className="mx-auto w-full max-w-4xl" groups={groups}
    onSend={(id) => setGroups(groups.map((group) => ({ ...group, messages: group.messages.filter((mail) => mail.id !== id) })))} />;
}
