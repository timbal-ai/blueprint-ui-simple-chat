import { PromptBox } from "@/chat/prompt-box";
import { toast } from "@/house/controls/toast";
import { greeting } from "@/house/format";
import { HomeWelcome } from "@/house/layout/home-welcome";

import { SPAIN_OUTLINE } from "./spain-outline";

const VANS = [
  { id: "v1", lng: -0.38, lat: 39.47, live: true },
  { id: "v2", lng: -3.7, lat: 40.42, live: true },
  { id: "v3", lng: -0.89, lat: 41.65, live: true },
];

/** The top of a home page, whole: `/gallery/screens/home` has it with its figures and what follows. */
export default function HomeWelcomeSample() {
  return (
    <HomeWelcome
      greeting={`${greeting()}, Alex`}
      line="5 visits closed since yesterday evening."
      ask={<PromptBox mark attach={false} aria-label="Ask about your work" placeholder="Ask about your work" onSubmit={(text) => toast(text)} />}
      waiting={[
        { label: "Decide purchases", count: 4, to: "/gallery/screens/approvals" },
        { label: "Pack orders", count: 12, to: "/gallery/screens/orders" },
      ]}
      live={{ label: "Vans on the road", count: 3, to: "/gallery/screens/visits" }}
      map={{ outline: SPAIN_OUTLINE, points: VANS, callout: { pointId: "v1", title: "Valencia", detail: "Boiler service · 11:40" }, label: "Three vans on the road, the last one in Valencia" }}
    />
  );
}
