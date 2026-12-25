export const tableEn = {
  selectPage: "Select all rows on this page",
  selectRow: (name: string) => `Select ${name}`,
  empty: "No rows to show",
  showing: (range: string) => `Showing ${range}`,
  page: (number: string) => `Page ${number}`,
  pagination: "Pagination",
};

export const tableEs: typeof tableEn = {
  selectPage: "Seleccionar todas las filas de esta página",
  selectRow: (name) => `Seleccionar ${name}`,
  empty: "No hay filas para mostrar",
  showing: (range) => `Mostrando ${range}`,
  page: (number) => `Página ${number}`,
  pagination: "Paginación",
};

export const tableCa: typeof tableEn = {
  selectPage: "Selecciona totes les files d’aquesta pàgina",
  selectRow: (name) => `Selecciona ${name}`,
  empty: "No hi ha files per mostrar",
  showing: (range) => `Es mostren ${range}`,
  page: (number) => `Pàgina ${number}`,
  pagination: "Paginació",
};
