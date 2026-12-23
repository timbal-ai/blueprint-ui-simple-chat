/** The words of `src/house/files`: one key per piece, the same shape in both languages. */
export const filesEn = {
  common: { save: "Save", saved: "Saved", undo: "Undo", remove: "Remove", preview: "Preview", empty: "Nothing here yet", copied: "Copied", earlier: "Move up", later: "Move down" },
  recording: {
    start: "Start", end: "End", invalid: "Check the times against the recording.", title: "Clip title", clip: "Save clip", copy: "Copy link",
    overlap: "Overlap", trim: "Trim first cue", position: "Playhead", here: "Use playhead", add: "Add chapter", chapter: "Chapter name",
    clash: "A chapter already starts here.", length: "Duration", select: "Choose the first and last lines", range: "Clip range",
  },
  proof: { swap: "Replace", choose: "Select the frame to replace", build: "Build PDF", built: "PDF built", omitted: "Left out", include: "Include", picks: "Selected frames", submit: "Save selection" },
  drive: { free: "available", full: "Storage full", uploads: "Uploading", back: "Up a folder" },
  share: { access: "Link access", private: "Invited people only", public: "Anyone with the link", view: "Can view", edit: "Can edit", email: "Email address", role: "Permission", owner: "Owner", invite: "Grant access", ask: "Share this file?", duplicate: "Already has access", changed: "Link access updated", open: "Enable public viewing?" },
  review: { current: "Current", compare: "Compare with", restore: "Restore version", ask: "Replace the current version?", note: "Comment", post: "Post comment", send: "Post this comment?", agree: "Agree", pin: "Comment on paragraph", version: "Version" },
  merge: { local: "Offline", remote: "Online", merged: "Merged draft", remaining: "Unresolved", ask: "Save the merged document?" },
  fit: { translation: "Translation", width: "Button width", long: "Too wide for the button", over: "Over the character limit", fits: "Fits" },
  redact: { copy: "Copy preview", server: "Only the server removes data from the document. Copying leaves the original intact.", invalid: "Check the selected text ranges.", act: "Remove from original", ask: "Permanently remove the selected text on the server?", sent: "Removal requested" },
  assets: { download: "Download ZIP", manifest: "Included files" },
  links: { old: "Retired", next: "Replacement", change: "Update links", changed: "Links updated", invalid: "Check the destination." },
};

export const filesEs: typeof filesEn = {
  common: { save: "Guardar", saved: "Guardado", undo: "Deshacer", remove: "Quitar", preview: "Vista previa", empty: "Todavía no hay nada", copied: "Copiado", earlier: "Subir", later: "Bajar" },
  recording: {
    start: "Inicio", end: "Fin", invalid: "Comprueba los tiempos de la grabación.", title: "Título del fragmento", clip: "Guardar fragmento", copy: "Copiar enlace",
    overlap: "Solapamiento", trim: "Acortar el primero", position: "Posición", here: "Usar posición", add: "Añadir capítulo", chapter: "Nombre del capítulo",
    clash: "Ya empieza un capítulo aquí.", length: "Duración", select: "Elige la primera y la última línea", range: "Intervalo",
  },
  proof: { swap: "Sustituir", choose: "Elige el fotograma que quieres sustituir", build: "Crear PDF", built: "PDF creado", omitted: "Excluidas", include: "Incluir", picks: "Fotogramas elegidos", submit: "Guardar selección" },
  drive: { free: "disponibles", full: "Sin espacio", uploads: "Subiendo", back: "Subir una carpeta" },
  share: { access: "Acceso por enlace", private: "Solo invitados", public: "Cualquiera con el enlace", view: "Puede ver", edit: "Puede editar", email: "Correo electrónico", role: "Permiso", owner: "Propietario", invite: "Dar acceso", ask: "¿Compartir este archivo?", duplicate: "Ya tiene acceso", changed: "Acceso actualizado", open: "¿Permitir el acceso público de lectura?" },
  review: { current: "Actual", compare: "Comparar con", restore: "Restaurar versión", ask: "¿Reemplazar la versión actual?", note: "Comentario", post: "Publicar", send: "¿Publicar el comentario?", agree: "De acuerdo", pin: "Comentar párrafo", version: "Versión" },
  merge: { local: "Sin conexión", remote: "En línea", merged: "Texto combinado", remaining: "Sin resolver", ask: "¿Guardar el documento combinado?" },
  fit: { translation: "Traducción", width: "Ancho del botón", long: "No cabe en el botón", over: "Supera el límite de caracteres", fits: "Cabe" },
  redact: { copy: "Copiar vista previa", server: "Solo el servidor elimina datos del documento. Copiar no modifica el original.", invalid: "Revisa los intervalos de texto.", act: "Eliminar del original", ask: "¿Eliminar definitivamente el texto seleccionado en el servidor?", sent: "Eliminación solicitada" },
  assets: { download: "Descargar ZIP", manifest: "Archivos incluidos" },
  links: { old: "Retirado", next: "Destino nuevo", change: "Actualizar enlaces", changed: "Enlaces actualizados", invalid: "Revisa el destino." },
};
