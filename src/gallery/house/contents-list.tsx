import { ContentsList } from "@/house/menu/contents-list";

export default function Sample() {
  return <div className="mx-auto max-w-3xl text-sm leading-relaxed text-ink-secondary [&_h2]:mb-3 [&_h2]:text-heading [&_h2]:font-medium [&_h2]:text-ink [&_h3]:mb-2 [&_h3]:font-medium [&_h3]:text-ink [&_p]:mb-6">
    <ContentsList>
      <h2>Dispatch handbook</h2>
      <p>Start each shift with the overnight handover. Check the loading bays against the departures board before releasing a vehicle.</p>
      <h3>Priority loads</h3>
      <p>Reserve the first open bay for refrigerated goods. Scan each seal at the gate and record the temperature before unloading.</p>
      <h3>Driver check-in</h3>
      <p>Match the registration to the booking. If a substitute driver arrives, request a new dispatch note from the carrier.</p>
      <h2>Exceptions</h2>
      <p>A blocked shipment stays in the holding area until a supervisor clears it. Keep the original seal in the inspection bag.</p>
      <h3>Late arrivals</h3>
      <p>After fifteen minutes, offer the slot to the first vehicle on standby. Confirm a replacement time with the driver.</p>
      <h3>Damaged seals</h3>
      <p>Photograph the seal and notify the receiving lead. Two people must be present when the trailer opens.</p>
      <h2>Shift handover</h2>
      <p>List vehicles still in the yard, open inspections and the next scheduled collection. Name the person taking over each incident.</p>
    </ContentsList>
  </div>;
}
