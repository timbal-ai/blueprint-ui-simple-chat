import { useNavigate } from "react-router-dom";

import { SegmentedControl } from "@/house/controls/segmented-control";
import { Plus } from "@/house/icons";
import { PageState } from "@/house/layout/page-state";
import { DealPipelineBoard } from "@/house/list/deal-pipeline-board";
import { DealsClosingSoon } from "@/house/list/deals-closing-soon";
import { dealTotal, type SalesDeal } from "@/house/list/sales-model";
import { useTableAddress } from "@/house/list/use-table-address";
import { HeaderActions } from "@/house/menu/header-actions";
import { minorCurrency, moneyShort } from "@/house/format";
import { apiSend } from "@/lib/api/request";
import { useApiQuery } from "@/lib/api/use-api-query";
import { useListReturn } from "@/lib/list-return";
import { urlChoice, urlText, useUrlState } from "@/lib/use-url-state";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";

import { dealPath, OWNERS, SALES_PATH, STAGES } from "./sales-data";

const PATH = "/api/gallery/deals";
const VIEWS = ["board", "closing"] as const;
const SCHEMA = { view: urlChoice("view", VIEWS), query: urlText("q"), owner: urlText("owner"), size: urlText("size") };
const DEFAULTS = { view: "board" as (typeof VIEWS)[number], query: "", owner: "", size: "" };
const CUT = 20000;

/**
 * Two blocks as whole screens: the board and what closes next, on this
 * product's routes. The page's header names them and creates; each deal is a
 * link; the filters live in the address, so Back finds them as they were.
 *
 * @job Keep every open deal moving.
 * @see The deals whose close is in doubt, on their stage.
 * @act Drag one to its stage, or open it.
 */
export default function SalesScreen() {
  const deals = useApiQuery<SalesDeal[]>(PATH);
  const { state, setState } = useUrlState(SCHEMA, DEFAULTS);
  const address = useTableAddress();
  const navigate = useNavigate();
  useListReturn();

  const write = async (deal?: SalesDeal) => {
    if (deal) await apiSend(`${PATH}/${encodeURIComponent(deal.id)}`, "PATCH", { stage: deal.stage });
    deals.refresh();
  };

  return (
    <PageBody width="full">
      <ScreenHeader
        description={deals.data ? `${dealTotal(deals.data.filter((deal) => deal.stage !== "won"))} open` : undefined}
        actions={<HeaderActions acts={[{ id: "new", label: "New deal", icon: <Plus />, primary: true, onSelect: () => navigate(`${SALES_PATH}/new`) }]} />}
      />
      <SegmentedControl
        aria-label="View"
        className="self-start"
        options={[
          { value: "board", label: "Board" },
          { value: "closing", label: "Closing" },
        ]}
        value={state.view}
        onValueChange={(view) => setState((current) => ({ ...current, view: view as (typeof VIEWS)[number] }))}
      />
      <PageState query={deals} skeleton="page">
        {(rows) =>
          state.view === "board" ? (
            <DealPipelineBoard
              page
              deals={rows}
              stages={STAGES}
              wonStage="won"
              owners={OWNERS}
              sizes={[
                { label: `< ${moneyShort(CUT)}`, minimum: 0 },
                { label: `≥ ${moneyShort(CUT)}`, minimum: CUT * minorCurrency().unit },
              ]}
              filters={state}
              onFiltersChange={(filters) => setState((current) => ({ ...current, ...filters }))}
              rowHref={dealPath}
              onNew={(stage) => navigate(`${SALES_PATH}/new?stage=${encodeURIComponent(stage)}`)}
              onChange={(_, changed) => write(changed)}
            />
          ) : (
            <DealsClosingSoon page deals={rows.filter((deal) => deal.stage !== "won")} rowHref={dealPath} address={address}
              onWon={(deal, won) => write({ ...deal, stage: won ? "won" : deal.stage })} />
          )
        }
      </PageState>
    </PageBody>
  );
}
