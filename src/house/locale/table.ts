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
