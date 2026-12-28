import { useNavigate } from "react-router-dom";

import { useExampleLook } from "@/gallery/look-switch";
import { StartPage } from "@/house/agent/start-page";
import { RouteMap } from "@/house/figures/route-map";
import { SplitBar } from "@/house/figures/marks";
import { num } from "@/house/format";
import { GroupedList } from "@/house/list/grouped-list";
import { urlText, useUrlState } from "@/lib/use-url-state";
import { PageFill } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Button } from "@/stacks/ui/button";

import { BANK_GROUPS, BANK_POINTS, BANKS, FULL_TODAY, LORRY } from "./glass-data";

/**
 * Glass recycling in a city: at nine somebody decides which bottle banks
 * today's lorry empties. The map is the work, so it is the page; the banks
 * that overflow stand beside it, and pressing one finds it on the other.
 *
 * @job Choose the banks of the nine-thirty lorry.
 * @see Which overflow today and how near they are to each other.
 * @act Send the lorry to those.
 */
export default function GlassStart() {
  useExampleLook({ accent: "#1f7a54", nav: "top", rail: "brand", corners: "soft" });
  const navigate = useNavigate();
  const { state: { bank }, setState } = useUrlState({ bank: urlText("bank") }, { bank: "b12" });
  return (
    <PageFill bleed>
      <ScreenHeader description={`${num(BANKS.length)} banks read at 8:50`} actions={<Button size="sm" onClick={() => navigate("/gallery/screens/visits")}>Send the lorry</Button>} />
      <StartPage
        opening="stage"
        name="Rocío"
        line={`${num(FULL_TODAY.length)} banks overflow today, and the ${LORRY.leaves} lorry has room for ${num(LORRY.holds)}.`}
        scene={<RouteMap label="Bottle banks of the city" points={BANK_POINTS} focus={bank} onPick={(id) => setState({ bank: id ?? "" })} />}
      >
        <div className="flex flex-col gap-2">
          <SplitBar parts={[{ key: "picked", label: "On the lorry", value: FULL_TODAY.length, tone: "warning" }, { key: "room", label: "Room left", value: LORRY.holds - FULL_TODAY.length, tone: "neutral" }]} />
          <p className="text-body text-ink-secondary">Room for one more</p>
        </div>
        <GroupedList groups={BANK_GROUPS} selected={bank} onSelect={(id) => setState({ bank: id })} className="-mx-2" />
      </StartPage>
    </PageFill>
  );
}
