/** The words of the `moving` parts: one key per piece, the same shape in both languages. */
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
