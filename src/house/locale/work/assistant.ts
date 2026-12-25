/** The words of `src/house/assistant`: one key per piece, the same shape in every language. */
export const assistantEn = {
  actions: { undo: "Undo", saved: "Changes saved", empty: "Nothing here yet" },
  notices: { read: "Mark read", unread: "Mark unread", mute: "Mute", muted: "Muted", settings: "Notifications" },
  answer: { sources: "Sources", good: "Helpful", bad: "Not helpful", rated: "Feedback updated" },
  knowledge: { ready: "Synced", syncing: "Syncing", failed: "Sync failed", retry: "Retry", learned: "Indexed topics" },
  writing: { tone: "Tone", accept: "Accept", skip: "Dismiss", suggestions: "Suggestions", changed: "Revision applied" },
  fleet: { running: "Running", waiting: "Needs you", failed: "Failed", done: "Complete", retry: "Retry", retryAsk: "Retry this run?", attempts: "Retries", credits: "Credits left this month", log: "Run log" },
  workspace: { files: "Changed files", preview: "Preview", refresh: "Refresh", reviewed: "Reviewed", changed: "Review updated" },
  workflow: { add: "Add step", remove: "Remove", tools: "Allowed tools", run: "Run", ask: "Run this workflow?", steps: "Step order", running: "Running", done: "Complete", failed: "Failed", moved: "Workflow edited", up: "Move up", down: "Move down", starting: "Starting workflow" },
  setup: { name: "Name", instructions: "Instructions", knowledge: "Knowledge", tools: "Tools", test: "Test chat", save: "Save changes" },
  session: { pause: "Pause", resume: "Resume", ask: "Let the agent continue?", active: "Live", paused: "Paused", done: "Finished", log: "Actions" },
  support: { reply: "Suggested reply", send: "Send reply", ask: (to: string) => `Send this reply to ${to}?`, sent: "Reply sent" },
};

export const assistantEs: typeof assistantEn = {
  actions: { undo: "Deshacer", saved: "Cambios guardados", empty: "Nada por ahora" },
  notices: { read: "Marcar como leída", unread: "Marcar sin leer", mute: "Silenciar", muted: "Silenciado", settings: "Notificaciones" },
  answer: { sources: "Fuentes", good: "Útil", bad: "Poco útil", rated: "Valoración actualizada" },
  knowledge: { ready: "Al día", syncing: "Sincronizando", failed: "Error al sincronizar", retry: "Reintentar", learned: "Temas indexados" },
  writing: { tone: "Tono", accept: "Aceptar", skip: "Descartar", suggestions: "Sugerencias", changed: "Revisión aplicada" },
  fleet: { running: "En curso", waiting: "Requiere atención", failed: "Falló", done: "Completado", retry: "Reintentar", retryAsk: "¿Reintentar esta ejecución?", attempts: "Reintentos", credits: "Créditos restantes este mes", log: "Registro de ejecución" },
  workspace: { files: "Archivos modificados", preview: "Vista previa", refresh: "Actualizar", reviewed: "Revisado", changed: "Revisión actualizada" },
  workflow: { add: "Añadir paso", remove: "Quitar", tools: "Herramientas permitidas", run: "Ejecutar", ask: "¿Ejecutar este flujo?", steps: "Orden de los pasos", running: "En curso", done: "Completado", failed: "Falló", moved: "Flujo editado", up: "Subir", down: "Bajar", starting: "Iniciando flujo" },
  setup: { name: "Nombre", instructions: "Instrucciones", knowledge: "Conocimiento", tools: "Herramientas", test: "Chat de prueba", save: "Guardar cambios" },
  session: { pause: "Pausar", resume: "Reanudar", ask: "¿Dejar que el agente continúe?", active: "En directo", paused: "En pausa", done: "Finalizado", log: "Acciones" },
  support: { reply: "Respuesta sugerida", send: "Enviar respuesta", ask: (to) => `¿Enviar esta respuesta a ${to}?`, sent: "Respuesta enviada" },
};

export const assistantCa: typeof assistantEn = {
  actions: { undo: "Desfés", saved: "Canvis desats", empty: "Res de moment" },
  notices: { read: "Marca com a llegida", unread: "Marca com a no llegida", mute: "Silencia", muted: "Silenciat", settings: "Notificacions" },
  answer: { sources: "Fonts", good: "Útil", bad: "Poc útil", rated: "Valoració actualitzada" },
  knowledge: { ready: "Al dia", syncing: "S’està sincronitzant", failed: "Error en sincronitzar", retry: "Torna-ho a provar", learned: "Temes indexats" },
  writing: { tone: "To", accept: "Accepta", skip: "Descarta", suggestions: "Suggeriments", changed: "Revisió aplicada" },
  fleet: { running: "En curs", waiting: "Demana atenció", failed: "Ha fallat", done: "Completat", retry: "Torna-ho a provar", retryAsk: "Vols repetir aquesta execució?", attempts: "Reintents", credits: "Crèdits restants aquest mes", log: "Registre d’execució" },
  workspace: { files: "Fitxers modificats", preview: "Vista prèvia", refresh: "Actualitza", reviewed: "Revisat", changed: "Revisió actualitzada" },
  workflow: { add: "Afegeix un pas", remove: "Treu", tools: "Eines permeses", run: "Executa", ask: "Vols executar aquest flux?", steps: "Ordre dels passos", running: "En curs", done: "Completat", failed: "Ha fallat", moved: "Flux editat", up: "Puja", down: "Baixa", starting: "S’està iniciant el flux" },
  setup: { name: "Nom", instructions: "Instruccions", knowledge: "Coneixement", tools: "Eines", test: "Xat de prova", save: "Desa els canvis" },
  session: { pause: "Posa en pausa", resume: "Reprèn", ask: "Vols deixar que l’agent continuï?", active: "En directe", paused: "En pausa", done: "Finalitzat", log: "Accions" },
  support: { reply: "Resposta suggerida", send: "Envia la resposta", ask: (to) => `Vols enviar aquesta resposta a ${to}?`, sent: "Resposta enviada" },
};
