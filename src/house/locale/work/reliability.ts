/** The words of `src/house/reliability`: one key per piece, the same shape in both languages. */
export const reliabilityEn = {
  empty: "No readings",
  health: {
    up: "Available", slow: "Slow", down: "Offline", current: "Current", stale: "Stale", late: "Late", broken: "Failed",
    service: "available", source: "on time", table: "current", region: "within range",
    usual: "7-day median", last: "Last sync", sla: "SLA", updated: "Updated", never: "Never",
    missed: "Missed runs", held: "Blocked models", failed: "Failing for", reconnect: "Reconnect",
    ask: (name: string) => `Reconnect ${name} and resume syncing?`,
  },
  limits: { host: "Host", cpu: "CPU", memory: "Memory", alert: "Alert", spent: "Spent", forecast: "Forecast", budget: "Budget", excess: "Over budget", workloads: "Largest workloads" },
  days: { down: "Offline", slow: "Slow", ok: "Available", missing: "Not measured", prior: "Previous month", rows: "Rows", unusual: "Unusual volume" },
  run: { median: "Median", path: "Critical path", longest: "Longest" },
  incident: { lead: "Lead", update: "Add an update", post: "Post update", ask: (label: string) => `Post to ${label}?` },
  cover: { gap: "No cover", call: "Call", ask: (name: string) => `Call ${name}?` },
  events: { rule: "Keep", first: "Keep earliest", last: "Keep latest", keep: "Keep", drop: "Drop", apply: "Enable rule", ask: (label: string) => `Discard future repeats in ${label}?` },
  dates: { order: "Date order", dmy: "Day first", mdy: "Month first", ymd: "Year first", format: "Wrong format", date: "Invalid date", time: "Invalid time", held: "Set aside", apply: "Import valid rows", ask: (n: string) => `Import ${n} into this dataset?` },
  jobs: { none: "No missing dates", queue: "Queue jobs", count: "Selected", ask: (n: string, label: string) => `Queue ${n} for ${label}?` },
};

export const reliabilityEs: typeof reliabilityEn = {
  empty: "Sin datos",
  health: {
    up: "Disponible", slow: "Lento", down: "Sin servicio", current: "Al día", stale: "Obsoleta", late: "Con retraso", broken: "Error",
    service: "disponibles", source: "a tiempo", table: "al día", region: "dentro del límite",
    usual: "Mediana de 7 días", last: "Última sincronización", sla: "SLA", updated: "Actualización", never: "Nunca",
    missed: "Ejecuciones omitidas", held: "Modelos bloqueados", failed: "Tiempo con error", reconnect: "Reconectar",
    ask: (name) => `¿Reconectar ${name} y reanudar la sincronización?`,
  },
  limits: { host: "Servidor", cpu: "CPU", memory: "Memoria", alert: "Alerta", spent: "Gasto", forecast: "Previsión", budget: "Presupuesto", excess: "Exceso", workloads: "Mayor consumo" },
  days: { down: "Sin servicio", slow: "Lento", ok: "Disponible", missing: "Sin medición", prior: "Mes anterior", rows: "Filas", unusual: "Volumen atípico" },
  run: { median: "Mediana", path: "Ruta crítica", longest: "Mayor duración" },
  incident: { lead: "Responsable", update: "Añadir novedad", post: "Publicar", ask: (label) => `¿Publicar en ${label}?` },
  cover: { gap: "Sin cobertura", call: "Llamar", ask: (name) => `¿Llamar a ${name}?` },
  events: { rule: "Conservar", first: "Conservar primero", last: "Conservar último", keep: "Conservar", drop: "Omitir", apply: "Activar regla", ask: (label) => `¿Descartar futuras repeticiones en ${label}?` },
  dates: { order: "Orden de fecha", dmy: "Día primero", mdy: "Mes primero", ymd: "Año primero", format: "Formato incorrecto", date: "Fecha imposible", time: "Hora imposible", held: "Apartadas", apply: "Importar filas válidas", ask: (n) => `¿Importar ${n} en este conjunto?` },
  jobs: { none: "No faltan fechas", queue: "Encolar tareas", count: "Selección", ask: (n, label) => `¿Encolar ${n} para ${label}?` },
};
