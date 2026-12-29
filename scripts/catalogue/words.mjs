/**
 * The words a brief uses for a piece's job, in English and in Spanish, beside the ones its own
 * row carries in `src/house/catalog.ts`: "cuadrante", "albarán" or "clock-in" should find it.
 * A word here counts as the piece's own name. Accents are folded by the search.
 */
export const STACK_WORDS = {
  // Product entry and conversation. Search terms describe an intention, not a product type.
  "since-visit": ["since last visit", "changes since", "what changed", "desde la última visita", "qué ha cambiado", "novedades", "catch up", "while away", "al volver", "durante mi ausencia", "recap", "next steps", "resumen de cambios", "siguientes pasos"],
  "checklist": ["action items", "tareas pendientes", "acciones pendientes", "subtasks", "checklist", "to do", "subtareas", "pendientes", "inspection", "maintenance", "vehicle check", "visit", "service report", "pass fail", "inspección", "revisión", "mantenimiento de vehículos", "taller", "visita", "parte de trabajo"],
  "notifications-inbox": ["updates", "unread notifications", "notificaciones sin leer", "avisos del día"],
  "agents-overview": ["operations overview", "in progress", "needs attention", "resumen de actividad", "qué necesita atención"],
  // Resource allocation, travel and service. A constraint often matters more than the industry.
  "capacity-tradeoff": ["assign", "reassign", "capacity", "qualified", "driver", "workload", "reasignar", "asignar conductor", "capacidad", "carga de trabajo", "habilitación"],
  "daily-stacks": ["compare today with yesterday", "running total", "comparar hoy con ayer", "acumulado del día"],
  "response-log": ["incident timeline", "ongoing incidents", "incidencias activas", "incidencias abiertas", "historial de averías", "on call", "pager", "escalation", "guardia", "escalado", "retén"],
  "service-walk-in-queue": ["walk-in", "counter", "ventanilla", "turno", "waiting for service", "cola de atención"],
  "dotted-map": ["world map", "dotted map", "global locations", "mapa mundial", "mapa de puntos"],
  // Time
  "cover-grid": ["shifts", "rota", "roster", "claim", "open shift", "turnos", "cuadrante", "horario", "planilla"],
  "resource-timeline": ["who is away", "absences", "leave", "bookings", "fleet", "units", "vehicle availability", "occupancy", "timetable by room", "ausencias", "vacaciones", "quién está fuera", "reservas por sala", "flota", "ocupación", "disponibilidad", "live", "today's runs", "now", "en directo", "ahora"],
  "month-calendar": ["today", "appointments", "visits", "jobs of the day", "agenda", "citas", "visitas", "del día", "hoy", "month", "days off", "mes", "días"],
  "team-calendar": ["week", "meetings", "bookings", "semana", "reuniones", "reservas", "team calendar", "calendario del equipo"],
  "project-timeline": ["plan", "project", "works", "phases", "plan de obra", "proyecto", "fases", "roadmap", "hoja de ruta"],
  "slot-picker": ["slot", "book", "appointment", "hueco", "cita", "reservar"],
  "permission-matrix": ["skills", "certificates by person", "training", "qualifications", "matrix", "competencias", "formación", "carnés por persona", "titulaciones", "matriz"],
  // Work
  "deal-pipeline-board": ["sales board", "stages", "board", "opportunities", "tablero de ventas", "etapas", "tablero", "oportunidades", "comercial"],
  "contact-record": ["contacts", "people", "crm", "ficha de contacto", "contactos", "clientes"],
  "pipeline-board": ["stages", "board", "candidates", "hiring", "joiners", "leavers", "etapas", "fases", "tablero", "candidatos", "altas", "bajas"],
  "kanban-board": ["board", "tasks", "work orders", "workshop", "tablero", "tareas", "órdenes de trabajo", "taller"],
  "document-review": ["mark location on photo", "annotate image", "pin comments", "mark damage", "anotar imagen", "marcar daños", "comentarios sobre foto", "compare document versions", "restore version", "comparar versiones", "recuperar versión", "review a document", "compare versions", "condition report", "pinned comments", "revisar un documento", "informe de estado", "anotaciones"],
  "compare-slider": ["before after", "compare versions", "comparar cambios", "antes y después"],
  "decision-queue": ["suggestions", "proposed changes", "suggested changes", "apply changes", "before and after", "cambios propuestos", "sugerencias", "aplicar cambios", "waiting on me", "to do", "queue", "pending", "needs attention today", "priorities", "lo que espera", "pendientes", "cola", "necesita atención hoy", "prioridades", "approvers", "sign off in order", "cadena de aprobación", "firmas", "queue of work", "cola de trabajo"],
  "approval-request": ["approve", "decline", "sign off", "aprobar", "rechazar", "visto bueno", "autorizar"],
  // Records
  "org-chart": ["org chart", "reporting line", "manager", "organigrama", "jerarquía", "responsable"],
  "contact-card": ["contact", "phone", "email", "contacto", "teléfono"],
  "record-fields": ["details", "facts", "datos", "ficha"],
  "timeline": ["history", "events", "historial", "eventos"],
  "activity-timeline": ["activity", "changes", "actividad", "cambios"],
  "document-list": ["document", "file", "documento", "archivo"],
  "file-upload": ["upload", "photos", "attach", "subir", "fotos", "adjuntar"],
  "file-browser": ["uploads", "subidas", "drive", "folders", "carpetas", "documentos compartidos", "shared drive", "unidad compartida"],
  "signature-pad": ["signature", "sign", "proof of delivery", "customer sign-off", "firma", "firmar", "conformidad"],
  "customer-note": ["customer note", "instructions", "nota del cliente", "instrucciones"],
  "call-transcript": ["call", "transcript", "recording", "audio", "listen", "playback", "call centre", "call center", "contact centre", "call review", "quality", "llamada", "transcripción", "grabación", "escuchar", "centro de llamadas", "centralita", "calidad de llamadas", "meeting notes", "recap", "link interview quotes to findings", "acta", "resumen de reunión", "vincular evidencia entrevistas", "hallazgos", "extractos"],
  "call-panel": ["live call", "ongoing calls", "listen in", "call centre", "call center", "supervisor", "llamada en curso", "llamadas en directo", "centro de llamadas", "centralita"],
  "call-player": ["listen to a recording", "waveform", "audio visualizer", "audio player", "who speaks", "talk time", "voicemail", "voice note", "escuchar una grabación", "visualizador de audio", "forma de onda", "quién habla", "reproductor", "buzón de voz", "nota de voz"],
  "agent-call": ["voice agent", "test the agent", "talk to the agent", "phone agent", "speak", "practice call", "agente de voz", "probar el agente", "hablar con el agente", "llamada de prueba"],
  // The shape of a comparison matters more than an incidental "chart" in a description.
  "grouped-bar": ["bar chart", "compare groups", "gráfico de barras", "comparar categorías"],
  "multi-line": ["line chart", "time series", "compare trends", "gráfico de líneas", "serie temporal", "comparar tendencias"],
  "hour-heatmap": ["hourly demand", "peak hour", "time of day", "by weekday", "demanda por hora", "horas punta", "por día de la semana"],
  "donut-chart": ["pie chart", "share of total", "gráfico circular", "porcentaje del total"],
  "usage-forecast": ["projected values", "predict future", "previsión", "proyección", "valores previstos"],
  "scatter-chart": ["correlation", "outliers", "gráfico de dispersión", "correlación", "valores atípicos"],
  "compare-bars": ["rank by amount", "horizontal bars", "barras horizontales", "comparar importes"],
  "threshold-gauge": ["gauge", "threshold", "reading vs limit", "umbral", "lectura frente al límite"],
  "node-flow": ["power", "battery", "solar", "charging", "energía", "batería", "carga solar"],
  // Forms
  "setup-wizard": ["wizard", "steps", "new", "sign up a", "multi step form", "asistente", "pasos", "alta", "nuevo", "formulario por pasos", "first run", "setup", "configuración inicial"],
  "vertical-steps": ["steps", "progress", "pasos", "progreso"],
  "shift-planner": ["planificar turnos", "planificar", "turnos", "cuadrante", "rota", "schedule shifts"],
  "invoices-workspace": ["facturas pendientes", "facturas", "cobrar facturas", "unpaid invoices"],
  "growth-analytics": ["embudo", "embudo de altas", "signup funnel", "adquisición"],
  "sheet-editor": ["presupuesto en una hoja", "hoja de presupuesto", "hoja de cálculo", "spreadsheet", "budget sheet", "edit in a grid", "prices", "bulk edit", "rejilla", "precios", "edición masiva"],
  "amount-input": ["amount", "importe", "cantidad"],
  "address-autocomplete": ["address", "dirección"],
  // Money
  "invoice-editor": ["invoice lines", "new invoice", "líneas de factura", "nueva factura"],
  "receipt-policy-review": ["receipt", "ticket", "recibo", "ticket de compra", "expense claim", "nota de gastos", "dietas", "tickets", "justificante", "clasificar líneas", "reembolsar"],
  "budget-pace": ["budget", "spend", "presupuesto", "gasto"],
  "refund-request": ["refund", "return", "devolución", "abono", "reembolso"],
  "supplier-compare": ["suppliers", "compare offers", "proveedores", "comparar ofertas"],
  "tax-summary": ["tax", "vat", "impuestos", "iva"],
  "pay-statement": ["us paycheck", "401k", "year to date"],
  // Commerce and stock
  "order-tracker": ["tracking", "delivery", "shipment", "seguimiento", "entrega", "envío", "reparto"],
  "order-checkout": ["order", "pedido"],
  "itinerary": ["route", "stops", "ruta", "paradas", "reparto"],
  "room-layout-capacity": ["seats", "places", "plazas", "asientos", "assign a seat", "asignar plaza", "plano de asientos", "seating capacity", "aforo", "disposición", "aula", "montaje", "plazas disponibles"],
  "route-map": ["address on a map", "delivery address", "dirección", "dirección en el mapa"],
  // Original workflows. Index the decision, including the vocabulary missing from the English source.
  "handoff-readback": ["shift handover", "handoff", "relevo", "relevo de turno", "parte de relevo", "notas críticas", "acuse de recibo"],
  "workshop-waitlist": ["waitlist", "cancellation", "ofrecer plaza", "cancelada", "cancelación", "lista de espera"],
  "time-zone-overlap-finder": ["time zones", "husos horarios", "franja común", "zona horaria"],
  "stock-allocation": ["lots", "expiry", "fefo", "lotes", "caducidad", "rotación", "backorders", "allocate stock", "pendientes de servir", "repartir stock", "stock transfer", "traspaso", "entre almacenes"],
  "purchase-order-match": ["three way match", "goods receipt", "delivery note", "supplier invoice", "cuadrar", "albarán", "factura de proveedor", "pedido de compra"],
  "payment-allocation": ["apply a payment", "allocate", "aplicar cobro", "conciliar", "asignar pago", "repartir ingreso", "facturas pendientes"],
  "cash-runway-scenario": ["runway", "burn", "tesorería", "liquidez", "simular coste", "saldo"],
  "credit-note-composer": ["credit note", "abono", "factura rectificativa"],
  "warehouse-pick-path": ["preparar un pedido", "preparar pedidos", "picking", "pick route", "preparación de pedidos", "ruta de picking", "pasillos", "ubicación", "estantes"],
  "parcel-packing-bench": ["packing", "parcels", "boxes", "maximum weight", "embalaje", "bultos", "cajas", "repartir peso", "peso máximo", "empaquetar"],
  "delivery-promise-cutoff": ["cut-off", "delivery date", "hora de corte", "fecha de entrega"],
  "installment-rescheduler": ["instalments", "reschedule a payment", "aplazamiento", "plazos"],
  "milestone-billing-schedule": ["milestones", "billing plan", "hitos", "facturación por hitos"],
  "interview-loop-builder": ["interviews", "interview panel", "entrevistas", "entrevistador", "disponibilidad", "reordenar"],
  "csv-import": ["import", "spreadsheet", "importar", "hoja de cálculo", "excel"],
  "paragraph-merge": ["fusionar versiones", "sin conexión", "conflictos", "párrafo"],
  "ordered-proof": ["shortlist photos", "seleccionar fotos", "hoja de contactos", "fotogramas", "ordenar páginas", "ensamblar pdf"],
  "recording-editor": ["clip", "cortar", "fragmento", "transcripción", "recortar", "captions", "subtítulos", "solapamiento", "sincronizar", "ajustar tiempos", "marcar capítulos", "grabación", "reproductor"],
  "redaction-preview": ["ocultar", "anonimizar", "datos sensibles"],
};

// Where a smaller piece has its own interaction worth borrowing before a
// layout is chosen. Its name stays out of the pre-composition answer.
export const INTERACTIONS = {
  "decision-queue": "Review suggested field changes, before and after, or requests, one by one, oldest first, with the evidence beside each and the next one opening by itself",
  "contact-card": "Prepare a call or a meeting with a customer: who they are, how to reach them and what is agreed",
  "checklist": "Take a visit, an inspection or a process step by step, with what was found, a photo and who signed",
  "cover-grid": "See which shift is left uncovered before approving a leave",
  "document-list": "Renew or sign a document before it expires, the soonest first",
  "resource-timeline": "Place visits or bookings on technicians, rooms or vehicles over the days and see clashes",
  "call-transcript": "Review a phone call or an interview: the conversation follows its recording, the transcript moments that matter are one press away, and a finding leads back to the words that prove it",
  "call-panel": "Follow a live call as it is spoken, and act on it without leaving the others",
  "call-player": "Listen to a recording knowing who speaks where, and go straight to the moment that matters",
  "agent-call": "Call a voice agent from the page to hear how it answers",
  "since-visit": "Compare the current reading with the user's last visit and let them mark individual changes as seen",
  "room-layout-capacity": "Inspect availability at a position, select it and update the occupancy count without losing the surrounding places",
  "document-review": "Attach an observation to a position in an image and keep that location when discussing or resolving it",
  "route-map": "Locate vehicles on their routes, focus one stop while retaining nearby alternatives and return to the whole area",
  "operations-map": "Open a map incident from the activity feed, inspect its location and replay earlier observations before returning to the latest snapshot",
};

/**
 * Specialised category words are weaker evidence than a match on the actual interaction.
 */
export const SPECIALIST_CATEGORIES = new Set(["AI Chat", "AI chat", "AI Agents", "AI agents", "AI and LLM ops", "DevOps", "Developer tools", "Data pipelines", "Effects"]);

/** The house folders of that same world. */
export const SPECIALIST_FOLDERS = /^@\/house\/(?:reliability|delivery|usage|assistant)\//;

/** The words that say a query is about that world. */
export const SPECIALIST_WORDS = [
  "agent", "agents", "ai", "llm", "model", "models", "prompt", "prompts", "token", "tokens", "eval", "evals", "chatbot", "assistant", "copilot",
  "deploy", "deploys", "ci", "commit", "code", "repo", "flaky", "outage", "uptime", "latency", "slo", "server", "servers", "host", "hosts", "dbt", "connector", "webhook", "api", "trace", "sre", "devops", "automation", "automations", "automatización", "reliability", "rollback", "deployment",
  "agente", "agentes", "modelo", "modelos", "despliegue", "codigo", "caida", "latencia", "servidor", "asistente", "ia",
];

/** Avoid broad one-word matches like "stock" for a ticker in an inventory query. */
export const QUIET = new Set([
  "currency-converter", "loan-calculator", "expense-split", "testimonial-wall", "newsletter-signup", "waitlist-form", "sticky-signup", "cta-banner", "announcement-pill", "feature-tabs", "stats-band", "copy-prompt-box", "changelog-entry", "otp-input", "password-input", "card-input", "frosting-chatbox", "product-card", "cart-item", "pricing-calculator", "rating",
]);

/** Lines `stacks:find` prints when a query asks for what the catalogue does not have, so a search answers it honestly. */
export const NOTICES = [
  {
    words: ["home", "homepage", "home page", "welcome", "greeting", "landing", "daily overview", "daily brief", "dashboard", "start page", "inicio", "portada", "saludo", "bienvenida", "resumen del dia", "resumen diario"],
    text: "The first screen is house:start-page in the one of its seven openings that fits this work (registry/starts.md). A new product draws its direction first: bun run design:direction \"<product>\" (R1).",
  },
  {
    words: ["map", "maps", "street map", "route map", "mapa", "mapas", "callejero", "plano de calles"],
    text: "For geographic routes and selectable positions see house:route-map. Use house:operations-map for layers, incident activity and replay. DottedMap gives regional context.",
  },
];
