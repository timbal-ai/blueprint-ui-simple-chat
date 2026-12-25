/** The words of the `moving` parts: one key per piece, the same shape in every language. */
export const movingEn = {
  apps: { label: "Switch apps", search: "Find an app" },
  contents: { label: "On this page", depth: "Heading depth", level: (n: string) => `H${n}` },
  steps: { back: "Back", next: "Continue", finish: "Finish", done: "Complete" },
  side: { filter: "Filter", more: (n: string) => `${n}+` },
  bar: { all: "Select all", working: "Applying…" },
  result: { working: "Saving…", retry: "Try again", cancel: "Cancel", save: "Save" },
  invite: { role: "Join as", expiry: "Valid for", until: (day: string) => `Expires ${day}`, reset: "Reset link", question: "Replace this link?", detail: "The current link will stop working.", copy: "Copy", copied: "Copied", invalid: "Link unavailable" },
  failed: "Couldn’t complete that action",
  undo: "Undo",
};

export const movingEs: typeof movingEn = {
  apps: { label: "Cambiar de aplicación", search: "Buscar aplicación" },
  contents: { label: "En esta página", depth: "Nivel de títulos", level: (n) => `H${n}` },
  steps: { back: "Atrás", next: "Continuar", finish: "Terminar", done: "Completado" },
  side: { filter: "Filtrar", more: (n) => `${n}+` },
  bar: { all: "Seleccionar todo", working: "Aplicando…" },
  result: { working: "Guardando…", retry: "Reintentar", cancel: "Cancelar", save: "Guardar" },
  invite: { role: "Entrar como", expiry: "Validez", until: (day) => `Caduca el ${day}`, reset: "Restablecer enlace", question: "¿Sustituir el enlace?", detail: "El enlace actual dejará de funcionar.", copy: "Copiar", copied: "Copiado", invalid: "Enlace no disponible" },
  failed: "No se pudo completar la acción",
  undo: "Deshacer",
};

export const movingCa: typeof movingEn = {
  apps: { label: "Canvia d’aplicació", search: "Cerca una aplicació" },
  contents: { label: "En aquesta pàgina", depth: "Nivell de títols", level: (n) => `H${n}` },
  steps: { back: "Enrere", next: "Continua", finish: "Acaba", done: "Completat" },
  side: { filter: "Filtra", more: (n) => `${n}+` },
  bar: { all: "Selecciona-ho tot", working: "S’està aplicant…" },
  result: { working: "S’està desant…", retry: "Torna-ho a provar", cancel: "Cancel·la", save: "Desa" },
  invite: { role: "Entra com a", expiry: "Validesa", until: (day) => `Caduca el ${day}`, reset: "Restableix l’enllaç", question: "Vols substituir l’enllaç?", detail: "L’enllaç actual deixarà de funcionar.", copy: "Copia", copied: "Copiat", invalid: "Enllaç no disponible" },
  failed: "No s’ha pogut completar l’acció",
  undo: "Desfés",
};
