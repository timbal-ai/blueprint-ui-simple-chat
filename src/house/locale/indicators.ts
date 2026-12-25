export const indicatorsEn = {
  net: "net",
  runningTotal: "Running total",
  starting: "Starting point",
  since: (amount: string, label: string) => `${amount} since ${label}`,
  step: (label: string, amount: string, balance?: string) =>
    `${label}: ${amount}${balance ? `, running total ${balance}` : ""}`,
};

export const indicatorsEs: typeof indicatorsEn = {
  net: "neto",
  runningTotal: "Acumulado",
  starting: "Punto de partida",
  since: (amount, label) => `${amount} desde ${label}`,
  step: (label, amount, balance) => `${label}: ${amount}${balance ? `, acumulado ${balance}` : ""}`,
};

export const indicatorsCa: typeof indicatorsEn = {
  net: "net",
  runningTotal: "Acumulat",
  starting: "Punt de partida",
  since: (amount, label) => `${amount} des de ${label}`,
  step: (label, amount, balance) => `${label}: ${amount}${balance ? `, acumulat ${balance}` : ""}`,
};
