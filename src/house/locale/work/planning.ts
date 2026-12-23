/** The words of `src/house/planning`: one key per piece, the same shape in both languages. */
export const planningEn = {
  all: "Select all rows",
  sheet: { total: "Total", change: "Change", fill: "Fill rows", value: "New value", invalid: "Use numbers with up to two decimal places.", outside: "The pasted range doesn’t fit.", save: "Save plan", saved: "Plan saved", empty: "No rows to plan", changed: "Changed cells" },
  tasks: { task: "Task", tasks: "Tasks", status: "Status", owner: "Owner", due: "Due date", edit: "Update tasks", saved: "Tasks updated" },
  team: { people: "Show calendars", free: "Free", focus: "Focus", meeting: "Meeting", none: "No availability", book: "Book time", booked: "Time booked", choose: "Choose a free time", empty: "Select a calendar" },
  project: { work: "Work", task: "Task", milestone: "Milestone", depends: "After", next: "Unlocks", conflict: "Starts before its predecessor finishes", empty: "No work this week" },
  wait: { seats: "Seats filled", waiting: "Waiting", pending: "Awaiting reply", offer: "Offer seat", ask: (name: string) => `Send the invitation to ${name}?`, full: "Class full", empty: "Nobody waiting", accepted: "Joined", declined: "Passed" },
  zones: { all: "Everyone working", none: "No shared hour", closed: "Off hours", open: "Working", empty: "No cities", pick: "Select a UTC hour" },
  loop: { start: "Start", earlier: "Move earlier", later: "Move later", conflict: "Busy", free: "Available", save: "Save schedule", saved: "Schedule saved", empty: "No interviews scheduled" },
  room: { count: "Guests", layout: "Seating", seats: "Capacity", spare: "Spare seats", short: "Seats short", exact: "Exact fit", empty: "No layouts", invalid: "Enter a whole number of guests." },
  queue: { waiting: "Waiting", idle: "Open", call: "Call next", absent: "No-show", done: "Finish", empty: "No tickets waiting", ask: (act: string, ticket: string, desk: string) => `${act} · ${ticket} at ${desk}?` },
};

export const planningEs: typeof planningEn = {
  all: "Seleccionar todas las filas",
  sheet: { total: "Total", change: "Cambio", fill: "Rellenar filas", value: "Nuevo valor", invalid: "Usa números con dos decimales como máximo.", outside: "El rango pegado no cabe.", save: "Guardar plan", saved: "Plan guardado", empty: "Sin filas para planificar", changed: "Celdas modificadas" },
  tasks: { task: "Tarea", tasks: "Tareas", status: "Estado", owner: "Responsable", due: "Vencimiento", edit: "Actualizar tareas", saved: "Tareas actualizadas" },
  team: { people: "Mostrar calendarios", free: "Libre", focus: "Concentración", meeting: "Reunión", none: "Sin disponibilidad", book: "Reservar hora", booked: "Hora reservada", choose: "Elige una hora libre", empty: "Elige un calendario" },
  project: { work: "Trabajo", task: "Tarea", milestone: "Hito", depends: "Depende de", next: "Desbloquea", conflict: "Empieza antes de que termine la tarea previa", empty: "Sin trabajo esta semana" },
  wait: { seats: "Plazas ocupadas", waiting: "En espera", pending: "Esperando respuesta", offer: "Ofrecer plaza", ask: (name) => `¿Enviar la invitación a ${name}?`, full: "Clase completa", empty: "Nadie en espera", accepted: "Se unió", declined: "Pasó" },
  zones: { all: "Todos trabajando", none: "Sin horas comunes", closed: "Fuera de horario", open: "En horario", empty: "Sin ciudades", pick: "Elige una hora UTC" },
  loop: { start: "Inicio", earlier: "Adelantar", later: "Retrasar", conflict: "Ocupado", free: "Disponible", save: "Guardar horario", saved: "Horario guardado", empty: "Sin entrevistas programadas" },
  room: { count: "Asistentes", layout: "Distribución", seats: "Aforo", spare: "Plazas libres", short: "Plazas que faltan", exact: "Aforo exacto", empty: "Sin opciones", invalid: "Indica un número entero de asistentes." },
  queue: { waiting: "En espera", idle: "Libre", call: "Llamar", absent: "Ausente", done: "Finalizar", empty: "Sin turnos en espera", ask: (act, ticket, desk) => `¿${act} · ${ticket} en ${desk}?` },
};
