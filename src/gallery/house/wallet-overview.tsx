import { addDays, today } from "@/house/format";

import { WalletOverview } from "@/house/money/wallet-overview";
export default function WalletOverviewSample() {
  return (
    <WalletOverview
      className="mx-auto w-full max-w-2xl"
      label="Main wallet"
      balance={427391}
      cards={[
        { id: "a", label: "Daily", lastFour: "0312" },
        { id: "b", label: "Travel", lastFour: "8123" },
      ]}
      bills={[
        { id: "1", label: "Studio rent", date: addDays(today(), 2), amount: 94000 },
        { id: "2", label: "Broadband", date: addDays(today(), 5), amount: 4235 },
      ]}
      payouts={[
        { id: "3", label: "Workshop fees", date: addDays(today(), 4), amount: 125490 },
        { id: "4", label: "Licensing", date: addDays(today(), 8), amount: 45000 },
      ]}
    />
  );
}
