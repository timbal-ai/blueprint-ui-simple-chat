/** The words of `src/house/delivery`: one key per piece, the same shape in both languages. */
export const deliveryEn = {
  gate: { ready: "Ready", hold: "On hold", minimum: "Minimum", maximum: "Maximum", none: "No checks available" },
  usage: { used: "Used", forecast: "Projected", alert: "Alert at", reached: "Alert reached", risk: "Above target at this pace", hint: "Projection uses the daily average so far." },
  log: { done: "Completed", failed: "Failed", reversed: "Rolled back", empty: "No activity" },
  queue: { target: "Target", late: "Overdue", empty: "Nothing waiting" },
  impact: { empty: "No open issues", hourly: "Hourly counts" },
  retries: { empty: "No recoveries on retry", cost: "Extra time", retries: "Retries", restore: "Restore", paused: "Paused" },
  score: { previous: "Previously", empty: "No measurements" },
  attempts: { retry: "Retry", ask: (id: string) => `Send ${id} again?`, response: "Latest response", empty: "No attempts yet", attempt: "Attempt" },
  audience: { pass: "Matches", fail: "Outside", needs: "Requires", missing: "Unknown", all: "No restrictions", empty: "No examples" },
  digest: { add: "Added", change: "Changed", fix: "Fixed", omit: "Exclude", copy: "Copy Markdown", copied: "Markdown copied", empty: "Nothing to include", preview: "Preview" },
};

export const deliveryEs: typeof deliveryEn = {
  gate: { ready: "Listo", hold: "En espera", minimum: "Mínimo", maximum: "Máximo", none: "Sin comprobaciones" },
  usage: { used: "Consumo", forecast: "Previsión", alert: "Alerta en", reached: "Umbral alcanzado", risk: "A este ritmo se superará el umbral", hint: "La previsión usa la media diaria hasta hoy." },
  log: { done: "Completado", failed: "Fallido", reversed: "Revertido", empty: "Sin actividad" },
  queue: { target: "Objetivo", late: "Fuera de plazo", empty: "Nada en espera" },
  impact: { empty: "Sin incidencias abiertas", hourly: "Recuento por hora" },
  retries: { empty: "Sin recuperaciones al reintentar", cost: "Tiempo extra", retries: "Reintentos", restore: "Restaurar", paused: "En pausa" },
  score: { previous: "Antes", empty: "Sin mediciones" },
  attempts: { retry: "Reintentar", ask: (id) => `¿Volver a enviar ${id}?`, response: "Última respuesta", empty: "Sin intentos", attempt: "Intento" },
  audience: { pass: "Cumple", fail: "No cumple", needs: "Requiere", missing: "Desconocido", all: "Sin restricciones", empty: "Sin ejemplos" },
  digest: { add: "Novedades", change: "Cambios", fix: "Correcciones", omit: "Excluir", copy: "Copiar Markdown", copied: "Markdown copiado", empty: "Nada que incluir", preview: "Vista previa" },
};
