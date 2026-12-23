import { addDays, dayMonth, money, num } from "@/house/format";

export const dates = Array.from({ length: 28 }, (_, i) => dayMonth(addDays("2026-11-01", i)));
export const signal = (start: number, step: number, range: number, phase: number) =>
  dates.map((_, i) => Math.round(start + i * step + range * (Math.sin((i + phase) / 2) + Math.cos(i * 1.7 + phase) / 3)));

export const metric = (label: string, values: number[], format: (n: number) => string = num) => ({
  label, format, points: dates.map((date, i) => ({ label: date, value: values[i] })),
});
export const shop = [
  metric("Sales", signal(3200, 61, 440, 3), money),
  metric("Orders", signal(106, 2, 21, 0)),
  metric("Store visits", signal(3100, 43, 295, 6)),
];
export const stock = [
  metric("On hand", signal(2700, -22, 103, 4)),
  metric("Reserved", signal(478, 5, 43, 7)),
  metric("In transit", signal(340, -2, 78, 1)),
];
