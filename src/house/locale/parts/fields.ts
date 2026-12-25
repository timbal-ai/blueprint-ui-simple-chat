/** The words of the `fields` parts: one key per piece, the same shape in every language. */
export const fieldsEn = {
  editor: {
    write: "Write", preview: "Preview", format: "Formatting", paragraph: "Paragraph", heading: "Heading", quote: "Quote",
    bold: "Bold", italic: "Italic", strike: "Strikethrough", code: "Code", link: "Link", list: "Bullets", ordered: "Numbered list", task: "Checklist",
    undo: "Undo", redo: "Redo", ask: "Ask assistant", placeholder: "Start writing…", empty: "Nothing to preview", count: (n: string) => `Words: ${n}`,
  },
  address: { search: "Street and number", manual: "Enter manually", loading: "Looking up addresses…", none: "No matches", failed: "Address lookup unavailable" },
  card: { label: "Payment card", loading: "Loading secure field…", note: "Only the payment provider receives your card details." },
  signature: { draw: "Draw", type: "Type instead", name: "Full name", label: "Signature", sign: "Sign here", clear: "Clear", undo: "Undo", export: "Use signature", failed: "Could not save signature", signed: "Signed" },
  keypad: { label: "Keypad", erase: "Delete digit", clear: "Clear" },
  duration: { invalid: "Use 1h 30, 90m or 1:30.", units: ["hour", "minute", "second"], suffix: ["h", "m", "s"] },
  unit: { label: "Unit", invalid: "Enter a number." },
  url: { invalid: "Enter a valid web address.", insecure: "Not secure", scheme: "Protocol" },
  stepper: { less: "Decrease", more: "Increase" },
};

export const fieldsEs: typeof fieldsEn = {
  editor: {
    write: "Escribir", preview: "Vista previa", format: "Formato", paragraph: "Párrafo", heading: "Título", quote: "Cita",
    bold: "Negrita", italic: "Cursiva", strike: "Tachado", code: "Código", link: "Enlace", list: "Viñetas", ordered: "Lista numerada", task: "Lista de tareas",
    undo: "Deshacer", redo: "Rehacer", ask: "Consultar al asistente", placeholder: "Empieza a escribir…", empty: "Sin contenido", count: n => `Palabras: ${n}`,
  },
  address: { search: "Calle y número", manual: "Escribir a mano", loading: "Buscando direcciones…", none: "Sin resultados", failed: "Búsqueda no disponible" },
  card: { label: "Tarjeta de pago", loading: "Cargando campo seguro…", note: "Solo el proveedor de pagos recibe los datos de tu tarjeta." },
  signature: { draw: "Dibujar", type: "Escribir", name: "Nombre completo", label: "Firma", sign: "Firma aquí", clear: "Borrar", undo: "Deshacer", export: "Usar firma", failed: "No se pudo guardar la firma", signed: "Firma" },
  keypad: { label: "Teclado", erase: "Borrar dígito", clear: "Borrar" },
  duration: { invalid: "Usa 1h 30, 90m o 1:30.", units: ["hora", "minuto", "segundo"], suffix: ["h", "m", "s"] },
  unit: { label: "Unidad", invalid: "Introduce un número." },
  url: { invalid: "Introduce una dirección web válida.", insecure: "No seguro", scheme: "Protocolo" },
  stepper: { less: "Disminuir", more: "Aumentar" },
};

export const fieldsCa: typeof fieldsEn = {
  editor: {
    write: "Escriu", preview: "Vista prèvia", format: "Format", paragraph: "Paràgraf", heading: "Títol", quote: "Citació",
    bold: "Negreta", italic: "Cursiva", strike: "Ratllat", code: "Codi", link: "Enllaç", list: "Pics", ordered: "Llista numerada", task: "Llista de tasques",
    undo: "Desfés", redo: "Refés", ask: "Consulta l’assistent", placeholder: "Comença a escriure…", empty: "Sense contingut", count: n => `Paraules: ${n}`,
  },
  address: { search: "Carrer i número", manual: "Escriu-la a mà", loading: "S’estan cercant adreces…", none: "Sense resultats", failed: "Cerca no disponible" },
  card: { label: "Targeta de pagament", loading: "S’està carregant el camp segur…", note: "Només el proveïdor de pagaments rep les dades de la teva targeta." },
  signature: { draw: "Dibuixa", type: "Escriu", name: "Nom complet", label: "Signatura", sign: "Signa aquí", clear: "Esborra", undo: "Desfés", export: "Fes servir la signatura", failed: "No s’ha pogut desar la signatura", signed: "Signatura" },
  keypad: { label: "Teclat", erase: "Esborra un dígit", clear: "Esborra" },
  duration: { invalid: "Fes servir 1h 30, 90m o 1:30.", units: ["hora", "minut", "segon"], suffix: ["h", "m", "s"] },
  unit: { label: "Unitat", invalid: "Introdueix un número." },
  url: { invalid: "Introdueix una adreça web vàlida.", insecure: "No segur", scheme: "Protocol" },
  stepper: { less: "Disminueix", more: "Augmenta" },
};
