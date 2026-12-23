export const trackingEn = {
  noteFrom: (name: string) => `Note from ${name}`,
  applied: (label: string) => `${label}.`,
  undone: (label: string) => `${label} undone.`,
  done: "done",
  current: "current",
  upcoming: "not yet",
  updates: "Delivery updates",
  copy: "Copy tracking number",
  copied: "Tracking number copied",
  copyFailed: "Could not copy the tracking number",
};

export const trackingEs: typeof trackingEn = {
  noteFrom: (name) => `Nota de ${name}`,
  applied: (label) => `${label}.`,
  undone: (label) => `${label}: acción deshecha.`,
  done: "completado",
  current: "actual",
  upcoming: "pendiente",
  updates: "Novedades de la entrega",
  copy: "Copiar número de seguimiento",
  copied: "Número de seguimiento copiado",
  copyFailed: "No se pudo copiar el número de seguimiento",
};
