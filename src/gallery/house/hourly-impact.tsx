import { HourlyImpact } from "@/house/delivery/hourly-impact";

export default function ImpactSample() {
  return (
    <HourlyImpact label="Open errors since 4.2" className="mx-auto w-full max-w-2xl" unit="users"
      start="2026-12-21T23:00:00Z" marker={{ label: "4.2 deployed", at: "2026-12-22T07:00:00Z" }}
      items={[
        { id: "cart", label: "Cart timed out", detail: "POST /checkout", affected: 286, hourly: [0,0,0,0,0,0,0,0,12,18,22,49,41,38,31,27,28,32,29,17,20,14,8,6] },
        { id: "session", label: "Missing session", detail: "auth/session.ts:48", affected: 137, hourly: [3,4,2,1,0,1,0,3,8,12,10,15,22,18,15,12,19,17,11,5,6,3,4,2] },
        { id: "upload", label: "Image rejected", detail: "PUT /avatar", affected: 68, hourly: [0,0,0,0,0,0,0,0,0,0,0,3,5,1,7,12,17,14,9,5,8,6,4,1] },
      ]}
    />
  );
}
