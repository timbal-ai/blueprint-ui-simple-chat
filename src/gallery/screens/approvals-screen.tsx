import { FilterSelect } from "@/house/layout/filter-select";
import type { SkeletonPage } from "@/house/layout/page-skeleton";
import { PageState } from "@/house/layout/page-state";
import { Toolbar } from "@/house/layout/toolbar";
import { DecisionQueue } from "@/house/record/decision-queue";
import { useApiQuery } from "@/lib/api/use-api-query";
import { useListReturn } from "@/lib/list-return";
import { urlChoice, useUrlState } from "@/lib/use-url-state";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";

import { CENTRES, decisionsOf, purchasePath, type Purchase } from "./approvals-data";

const SCHEMA = { centre: urlChoice("centre", CENTRES.map((centre) => centre.value)) };
const ALL = { value: "all", label: "All cost centres" };
const DEFAULTS = { centre: ALL.value };
const SKELETON: SkeletonPage = { bands: [{ height: 32 }, { height: 420 }] };

/**
 * The shelf's approvals screen: a budget owner's purchases that wait, the
 * oldest first; each opens its own page, where it is decided and the next
 * one that waits follows.
 *
 * @job Decide the purchases that wait on my budget.
 * @see The oldest request, at the top of the queue.
 * @act Open it, and approve it or pay the invoice.
 */
export default function ApprovalsScreen() {
  const purchases = useApiQuery<Purchase[]>("/api/gallery/purchases");
  const { state, setState } = useUrlState(SCHEMA, DEFAULTS);
  useListReturn();

  return (
    <PageBody width="column">
      <ScreenHeader />
      <Toolbar>
        <FilterSelect label="Cost centre" value={state.centre} onValueChange={(centre) => setState({ centre })} options={CENTRES} all={ALL} />
      </Toolbar>
      <PageState query={purchases} skeleton={SKELETON} empty={{ title: "Nothing waits on your budget" }} isEmpty={(rows) => rows.length === 0}>
        {(rows) => (
          <DecisionQueue
            label="Purchase requests"
            items={state.centre === ALL.value ? rows : rows.filter((purchase) => purchase.centre === state.centre)}
            decisions={decisionsOf}
            rowHref={purchasePath}
          />
        )}
      </PageState>
    </PageBody>
  );
}
