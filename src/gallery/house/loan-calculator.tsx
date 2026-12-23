import { LoanCalculator } from "@/house/money/loan-calculator";

export default function LoanSample() {
  return <LoanCalculator label="Equipment loan" className="mx-auto w-full max-w-2xl"
    principal={{ min: 100000, max: 10000000, step: 50000, value: 3200000 }}
    annualBps={{ min: 0, max: 1600, step: 5, value: 625 }}
    months={{ min: 12, max: 120, step: 6, value: 72 }} />;
}
