import { useNavigate } from "react-router-dom";

import { useExampleLook } from "@/gallery/look-switch";
import { StartBrief } from "@/house/agent/start-brief";
import { StartPage } from "@/house/agent/start-page";
import { Sparkline, SplitBar } from "@/house/figures/marks";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";

import { COOK, DISH, FISH, MILL, more, PORT, portMore, said } from "./tables-data";

/**
 * The owner of four restaurants, on the phone with a coffee: one minute to know how
 * last night went and what to change before noon. Nobody compares anything here,
 * so there is no table and no row of figures: four sentences, each with its proof.
 *
 * @job Know last night and settle what cannot wait until noon.
 * @see What was not a normal Friday, and why.
 * @act Raise the price of the dish, find a cook.
 */
export default function TablesStart() {
  useExampleLook({ accent: "#9c2f4b", nav: "top", rail: "sand", corners: "soft" });
  const navigate = useNavigate();
  return (
    <PageBody width="full">
      <ScreenHeader description="Last night, four kitchens" actions={<Button size="sm" variant="secondary" onClick={() => navigate("/gallery/screens/orders")}>All the tables</Button>} />
      <StartPage opening="brief" name="Teresa" line={`Last night took ${said.taken}, ${more} over a normal Friday.`}>
        <StartBrief
          points={[
            { id: "port", text: <><strong>Port</strong> did it alone: {said.port}, up {portMore}. The terrace opened again and turned twice.</>, proof: <Sparkline values={PORT.week} tone="brand" height={44} /> },
            { id: "mill", text: <>At <strong>Mill</strong>, {said.mill} people who had booked never came. It is three times a normal week.</>, act: { label: "Ask for a card on big tables", to: "/gallery/screens/cover" }, proof: <Sparkline values={MILL.week} tone="warning" height={44} /> },
            { id: "fish", text: <>Sea bass is at <strong>{said.fish} a kilo</strong>, from {said.was} on Monday. The dish leaves less than half of what it did.</>, act: { label: "Change the dish or its price", to: "/gallery/screens/quote" }, proof: <div className="flex flex-col gap-2"><SplitBar parts={DISH} /><Sparkline values={FISH.week} height={28} /></div> },
            { id: "cook", text: <><strong>{COOK.place}</strong> has no second cook for {COOK.off}. Bruno has done it before and is free.</>, act: { label: "Ask Bruno", to: "/gallery/screens/technician" }, proof: <span className="flex items-center gap-3 text-body text-ink-secondary"><Avatar name="Bruno Sala" size="lg" />Bruno Sala</span> },
          ]}
        />
      </StartPage>
    </PageBody>
  );
}
