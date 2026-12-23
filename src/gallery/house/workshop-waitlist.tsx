import { useState } from "react";
import { WorkshopWaitlist, type SeatRequest } from "@/house/planning/workshop-waitlist";
import { Button } from "@/stacks/ui/button";

export default function WorkshopWaitlistSample() {
  const [requests,setRequests] = useState<SeatRequest[]>(() => ["Alma Ruiz","Ivo Cruz","Lea Tan","Mia King"].map(label => ({ id: label,label,state: "waiting" })));
  const pending = requests.find(request => request.state === "pending");
  const update = (id: string, state: SeatRequest["state"]) => setRequests(list => list.map(item => item.id === id ? { ...item,state } : item));
  return <div className="mx-auto flex max-w-lg flex-col gap-4">
    <WorkshopWaitlist label="Wheel throwing · Saturday" capacity={12} enrolled={requests.some(item => item.state === "accepted") ? 12 : 11}
      requests={requests} onOffer={id => update(id,"pending")} />
    {pending && <div className="flex flex-wrap items-center justify-end gap-2">
      <span className="mr-auto text-body text-ink-secondary">Simulate {pending.label}’s reply</span>
      <Button variant="outline" size="sm" onClick={() => update(pending.id,"declined")}>Pass</Button>
      <Button variant="outline" size="sm" onClick={() => update(pending.id,"accepted")}>Accept</Button>
    </div>}
  </div>;
}
