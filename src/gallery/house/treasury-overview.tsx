import { TreasuryOverview } from "@/house/money/treasury-overview";
import { useMarket } from "./finance-market";
export default function Sample() {
  const { swap, holdings, flows } = useMarket(true);
  return <TreasuryOverview {...swap} holdings={holdings} flows={flows} />;
}
