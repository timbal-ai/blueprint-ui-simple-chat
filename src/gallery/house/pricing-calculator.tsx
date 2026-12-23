import { PricingCalculator } from "@/house/stock/pricing-calculator";

export default function PricingSample() {
  return <PricingCalculator label="Studio plan" seats={5} seatPrice={1200} usageLabel="Exports per month" usage={1800}
    tiers={[{ through: 500, price: 0 }, { through: 2000, price: 3 }, { through: 5000, price: 2 }]}
    annualDiscount={15} currentMonthly={12000} />;
}
