export const datesEn = {
  presets: "Quick ranges",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  start: "start",
  end: "end",
  unavailable: "unavailable",
  chooseEnd: "pick an end date",
  announceStart: (day: string) => `Start ${day}. Pick an end date.`,
  days: (n: number) => `${n} ${n === 1 ? "day" : "days"}`,
  applied: "Applied",
  cancel: "Cancel",
};

export const datesEs: typeof datesEn = {
  presets: "Rangos rápidos",
  previousMonth: "Mes anterior",
  nextMonth: "Mes siguiente",
  start: "inicio",
  end: "fin",
  unavailable: "no disponible",
  chooseEnd: "elige una fecha de fin",
  announceStart: (day) => `Inicio: ${day}. Elige una fecha de fin.`,
  days: (n) => `${n} ${n === 1 ? "día" : "días"}`,
  applied: "Aplicado",
  cancel: "Cancelar",
};
