/** The words of the `datagrid` parts: one key per piece, the same shape in both languages. */
export const datagridEn = {
  contact: { email: "Email", call: "Call", tags: "Tags", add: "Add tag", remove: "Remove", local: "local", saved: "Tags updated", copy: "Copy" },
  profile: { verified: "Verified", joined: "Joined", message: "Message", follow: "Follow", following: "Following", followers: "Followers", stopped: "Unfollowed" },
  reviews: { title: "Reviews", empty: "No reviews yet", helpful: "Helpful", removed: "Vote removed", verified: "Verified purchase", more: "Show more", stars: "Stars", shown: "Showing", of: "of" },
  cycle: { scope: "Scope", started: "In progress", done: "Completed", today: "Today", left: "Days left", late: "Behind", upcoming: "Upcoming" },
  estimate: { task: "Work to automate", people: "Team size", hours: "Hours per person / week", rate: "Hourly cost", saved: "Estimated annual savings", weekly: "Hours saved / week", annual: "Hours saved / year", ramp: "Weeks to full speed", week: "Week", share: "Time recovered" },
  compare: { before: "Before", after: "After" },
  carousel: { next: "Next slide", previous: "Previous slide", pause: "Pause", play: "Play", slide: "Slide" },
  expandableTable: { expand: "Expand all", collapse: "Collapse all", empty: "No records" },
  comparisonTable: { pick: "Compare plans", yes: "Included", no: "Not included", empty: "No plans" },
  orgChart: { search: "Find by name or role", none: "No people found", zoomIn: "Zoom in", zoomOut: "Zoom out", reset: "Reset view", expand: "Expand all", collapse: "Collapse all" },
  monthCalendar: { empty: "Nothing scheduled", title: "Event name", add: "Add event", more: (n: string) => `+${n} more` },
  itinerary: { empty: "No bookings", flight: "Flight", train: "Train", hotel: "Hotel", car: "Car", confirmed: "Confirmed", pending: "Pending", changed: "Changed", cancelled: "Cancelled", wait: "Layover", mismatch: "Different locations", conflict: "Times overlap", invalid: "Check times and time zones" },
  resizablePanels: { keys: "Arrows resize. Enter folds or restores. Escape cancels a drag." },
  swipeRow: { actions: "Actions", close: "Close actions" },
};

export const datagridEs: typeof datagridEn = {
  contact: { email: "Correo", call: "Llamar", tags: "Etiquetas", add: "Añadir etiqueta", remove: "Quitar", local: "local", saved: "Etiquetas actualizadas", copy: "Copiar" },
  profile: { verified: "Verificado", joined: "Desde", message: "Mensaje", follow: "Seguir", following: "Siguiendo", followers: "Seguidores", stopped: "Ya no sigues este perfil" },
  reviews: { title: "Reseñas", empty: "Aún no hay reseñas", helpful: "Útil", removed: "Voto retirado", verified: "Compra verificada", more: "Ver más", stars: "Estrellas", shown: "Mostrando", of: "de" },
  cycle: { scope: "Alcance", started: "En curso", done: "Completado", today: "Hoy", left: "Días restantes", late: "Con retraso", upcoming: "Próximo" },
  estimate: { task: "Trabajo que automatizar", people: "Personas", hours: "Horas por persona / semana", rate: "Coste por hora", saved: "Ahorro anual estimado", weekly: "Horas ahorradas / semana", annual: "Horas ahorradas / año", ramp: "Semanas hasta el máximo", week: "Semana", share: "Tiempo recuperado" },
  compare: { before: "Antes", after: "Después" },
  carousel: { next: "Siguiente", previous: "Anterior", pause: "Pausar", play: "Reproducir", slide: "Diapositiva" },
  expandableTable: { expand: "Abrir todo", collapse: "Cerrar todo", empty: "Sin registros" },
  comparisonTable: { pick: "Comparar planes", yes: "Incluido", no: "No incluido", empty: "Sin planes" },
  orgChart: { search: "Buscar por nombre o cargo", none: "No se encontraron personas", zoomIn: "Acercar", zoomOut: "Alejar", reset: "Restablecer vista", expand: "Abrir todo", collapse: "Cerrar todo" },
  monthCalendar: { empty: "Sin eventos", title: "Nombre del evento", add: "Añadir evento", more: (n) => `+${n} más` },
  itinerary: { empty: "Sin reservas", flight: "Vuelo", train: "Tren", hotel: "Hotel", car: "Coche", confirmed: "Confirmado", pending: "Pendiente", changed: "Modificado", cancelled: "Cancelado", wait: "Escala", mismatch: "Lugares distintos", conflict: "Horarios solapados", invalid: "Revisa las horas y las zonas horarias" },
  resizablePanels: { keys: "Las flechas ajustan el tamaño. Intro pliega o restaura. Escape cancela el arrastre." },
  swipeRow: { actions: "Acciones", close: "Cerrar acciones" },
};
