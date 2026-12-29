/** The words of the `talk` parts: one key per piece, the same shape in every language. */
export const talkEn = {
  viewer: { find: "Find in conversation", previous: "Previous match", next: "Next match", note: "Internal note", assistant: "Assistant", email: "Email", empty: "No messages yet", missing: "No matches" },
  search: { find: "Search conversations", empty: "No conversations found" },
  call: { live: "On call", mute: "Mute", unmute: "Unmute", muted: "Microphone off", open: "Microphone on", end: "Hang up", confirm: "End this call?", waiting: "Listening…" },
  transcript: { find: "Find in transcript", empty: "No transcript available", unavailable: "Recording unavailable", saving: "The recording is being saved", missing: "This call was not recorded", download: "Download the recording", moments: "Moments of the call" },
  player: { play: "Play", pause: "Pause", position: "Position in the call", back: (seconds: number) => `Back ${seconds} seconds`, speed: (times: number) => `Speed ${times}×` },
  drive: { root: "All files", name: "Name", owner: "Owner", size: "Size", storage: "Storage", other: "Other", items: "Items" },
  review: { approved: "Approved", waiting: "Pending", history: "Version history", comments: "Comments" },
  security: { methods: "Sign-in methods", sessions: "Sessions", history: "History", enabled: "On", disabled: "Off" },
};

export const talkEs: typeof talkEn = {
  viewer: { find: "Buscar en la conversación", previous: "Coincidencia anterior", next: "Coincidencia siguiente", note: "Nota interna", assistant: "Asistente", email: "Correo", empty: "Aún no hay mensajes", missing: "Sin coincidencias" },
  search: { find: "Buscar conversaciones", empty: "No se encontraron conversaciones" },
  call: { live: "En llamada", mute: "Silenciar", unmute: "Activar micro", muted: "Micrófono apagado", open: "Micrófono abierto", end: "Colgar", confirm: "¿Finalizar la llamada?", waiting: "Escuchando…" },
  transcript: { find: "Buscar en la transcripción", empty: "Transcripción no disponible", unavailable: "Grabación no disponible", saving: "La grabación se está guardando", missing: "Esta llamada no se grabó", download: "Descargar la grabación", moments: "Momentos de la llamada" },
  player: { play: "Reproducir", pause: "Pausar", position: "Posición en la llamada", back: (seconds: number) => `Volver ${seconds} segundos`, speed: (times: number) => `Velocidad ${String(times).replace(".", ",")}×` },
  drive: { root: "Todos los archivos", name: "Nombre", owner: "Responsable", size: "Tamaño", storage: "Almacenamiento", other: "Otros", items: "Elementos" },
  review: { approved: "Aprobado", waiting: "Pendiente", history: "Historial de versiones", comments: "Comentarios" },
  security: { methods: "Métodos de acceso", sessions: "Sesiones", history: "Historial", enabled: "Activa", disabled: "Inactiva" },
};

export const talkCa: typeof talkEn = {
  viewer: { find: "Cerca a la conversa", previous: "Coincidència anterior", next: "Coincidència següent", note: "Nota interna", assistant: "Assistent", email: "Correu", empty: "Encara no hi ha missatges", missing: "Sense coincidències" },
  search: { find: "Cerca converses", empty: "No s’han trobat converses" },
  call: { live: "En trucada", mute: "Silencia", unmute: "Activa el micro", muted: "Micròfon apagat", open: "Micròfon obert", end: "Penja", confirm: "Vols acabar la trucada?", waiting: "T’escolto…" },
  transcript: { find: "Cerca a la transcripció", empty: "Transcripció no disponible", unavailable: "Gravació no disponible", saving: "La gravació s’està desant", missing: "Aquesta trucada no es va gravar", download: "Baixa la gravació", moments: "Moments de la trucada" },
  player: { play: "Reprodueix", pause: "Posa en pausa", position: "Posició a la trucada", back: (seconds: number) => `Torna ${seconds} segons`, speed: (times: number) => `Velocitat ${String(times).replace(".", ",")}×` },
  drive: { root: "Tots els fitxers", name: "Nom", owner: "Responsable", size: "Mida", storage: "Emmagatzematge", other: "Altres", items: "Elements" },
  review: { approved: "Aprovat", waiting: "Pendent", history: "Historial de versions", comments: "Comentaris" },
  security: { methods: "Mètodes d’accés", sessions: "Sessions", history: "Historial", enabled: "Activa", disabled: "Inactiva" },
};
