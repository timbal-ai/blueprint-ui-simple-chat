/** The words of `src/house/stock`: one key per piece, the same shape in both languages. */
export const stockEn = {
  common: { empty: "No items", units: "Units", left: "Remaining", short: "Short", over: "Over by", stock: "On hand", reset: "Reset", price: "Price", total: "Total", date: "Date", invalid: "Check the quantity", color: "Colour", size: "Size", sold: "Sold out", undo: "Undo" },
  allocation: { transfer: "Create transfer", orders: "Allocate stock", lots: "Confirm lots", first: "Move first", oldest: "Oldest first", hold: "Quarantine", expired: "Expired", take: "Pick", give: "Allocate", waiting: "Still waiting", needed: "Requested", received: "Received", from: "At source", expires: "Expires", ordered: "Ordered", keep: "At source after transfer" },
  bundle: { each: "Per kit", kits: "Complete kits", limit: "Limiting part", need: "Needed for one more" },
  pack: { move: "Move to", selected: "Selected", act: "Seal boxes", weight: "g", free: "Capacity left", empty: "Drop items here", choose: "Select", box: "Box" },
  pick: { picked: "Picked", bay: "Bay", count: "Count", next: "Record count", shortage: "Record shortage", done: "Route complete", route: "Picking route", pending: "To pick", finish: "Submit counts", edit: "Recount" },
  grid: { locked: "Contract", selected: "Selected", change: "New price", apply: "Update prices", clear: "Clear selection" },
  ladder: { off: "Discount (%)", schedule: "Schedule prices", duplicate: "Date already used", order: "Choose a later date", percent: "Enter 1–100", lower: "Increase the discount", step: "Stage" },
  promise: { order: "Ordered at", cutoff: "Cutoff", late: "After cutoff", weekend: "Weekend", same: "Ships today", dispatch: "Dispatch", arrival: "Arrival", copy: "Copy estimate", copied: "Estimate copied", invalid: "Use 24-hour time (HH:MM)" },
  deposit: { now: "Due today", later: "On release", rate: "Deposit", act: "Reserve", limit: "Available" },
  product: { reviews: "Reviews", add: "Add to cart", added: "Added to cart", none: "Not offered", noReviews: "No reviews yet" },
  checkout: { item: "Items", delivery: "Delivery", code: "Promo code", invalid: "Code not recognised", savings: "Discount", pay: "Place order" },
};

export const stockEs: typeof stockEn = {
  common: { empty: "Sin artículos", units: "Unidades", left: "Restante", short: "Faltan", over: "Exceso", stock: "Existencias", reset: "Restablecer", price: "Precio", total: "Total", date: "Fecha", invalid: "Revisa la cantidad", color: "Color", size: "Talla", sold: "Agotado", undo: "Deshacer" },
  allocation: { transfer: "Crear traslado", orders: "Asignar unidades", lots: "Confirmar lotes", first: "Priorizar", oldest: "Por antigüedad", hold: "Cuarentena", expired: "Caducado", take: "Retirar", give: "Asignar", waiting: "Pendiente", needed: "Solicitado", received: "Recibido", from: "En origen", expires: "Caduca", ordered: "Pedido", keep: "En origen tras el traslado" },
  bundle: { each: "Por kit", kits: "Kits completos", limit: "Pieza limitante", need: "Faltan para otro kit" },
  pack: { move: "Mover a", selected: "Selección", act: "Cerrar cajas", weight: "g", free: "Capacidad libre", empty: "Suelta artículos aquí", choose: "Seleccionar", box: "Caja" },
  pick: { picked: "Recogido", bay: "Ubicación", count: "Cantidad", next: "Registrar", shortage: "Registrar faltante", done: "Ruta completada", route: "Ruta de recogida", pending: "Por recoger", finish: "Enviar recuento", edit: "Recontar" },
  grid: { locked: "Contrato", selected: "Selección", change: "Nuevo precio", apply: "Actualizar precios", clear: "Quitar selección" },
  ladder: { off: "Descuento (%)", schedule: "Programar precios", duplicate: "Fecha repetida", order: "Elige una fecha posterior", percent: "Indica de 1 a 100", lower: "Aumenta el descuento", step: "Etapa" },
  promise: { order: "Hora del pedido", cutoff: "Hora límite", late: "Fuera de plazo", weekend: "Fin de semana", same: "Sale hoy", dispatch: "Salida", arrival: "Entrega", copy: "Copiar previsión", copied: "Previsión copiada", invalid: "Usa el formato de 24 horas (HH:MM)" },
  deposit: { now: "Pago de hoy", later: "Al lanzamiento", rate: "Anticipo", act: "Reservar", limit: "Disponibles" },
  product: { reviews: "Reseñas", add: "Añadir al carrito", added: "Añadido al carrito", none: "No disponible", noReviews: "Sin reseñas" },
  checkout: { item: "Artículos", delivery: "Envío", code: "Código promocional", invalid: "Código no reconocido", savings: "Descuento", pay: "Hacer pedido" },
};
