import { CryptoSwap } from "@/house/money/crypto-swap";
import { useMarket } from "./finance-market";
export default function Sample() {
  const { swap } = useMarket();
  return <CryptoSwap {...swap} />;
}
