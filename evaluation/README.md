# Un encargo, una lectura independiente

Solo para quien coordina. Nada aquí se importa en la aplicación. No se invoca a ningún modelo ni servicio.

## 1. Aislar

Desde la raíz del blueprint, elige **un** archivo de `briefs/`. Del 01 al 08 son una sola decisión; del 09 al 20, productos enteros contados como los cuenta un cliente (el 09, el 10 y el 11 se parecen a los ejemplos de `src/gallery/starts`). **El 15, el 16 y del 18 al 20 están reservados**: solo para el examen de la sección 4. Ejemplo:

```sh
run=$(node evaluation/prepare.mjs 04)
```

Conserva el identificador y la ruta que devuelve. Se copia el estado actual, con dependencias locales y sin Git, cachés, `.env` ni este directorio. Cada ejecución crea otra copia temporal.

Abre **solo** `$run/app` en una sesión nueva. Pasa el contenido de `$run/brief.md` y esta instrucción: «Construye el flujo en esta copia siguiendo las guías del proyecto. Usa datos sintéticos reproducibles y el modo local. La revisión independiente se hará aparte». No pases otros casos, propuestas, criterios de evaluación ni el historial. No modifiques el blueprint para hacer pasar un caso.

## 2. Recorrer

Para la decisión principal, verifica en la aplicación y captura cada resultado sustancialmente distinto que pida el encargo. Comprueba el regreso y muestra el bloqueo y la recuperación cuando existan.

Con Playwright local, escribe los gestos en `$run/steps.mjs`, fuera del producto. El recorrido arranca en `/`, toma `01` y llama a la función exportada una vez por ancho y tema. Ejemplo de la firma; sustituye los selectores por los reales:

```js
export default async function walk(page, shot) {
  await page.getByRole("link", { name: "Abrir" }).click();
  await page.getByText("Pendiente", { exact: true }).waitFor();
  await shot();
  await page.getByRole("button", { name: "Guardar" }).click();
  await page.getByText("Actualizado", { exact: true }).waitFor();
  await shot();
}
```

Si la acción es irreversible, captura el momento previo a confirmar: ¿queda claro qué ocurrirá y que no se puede deshacer? Después, verifica en los datos qué se aplicó y qué sigue pendiente. Captura el resultado, no solo el aviso.

Usa solo código local revisado. Repite los mismos momentos en cada variante sin recargar entre gestos. Desde la raíz:

```sh
(cd "$run/app" && bun run screenshots --walk "$run/steps.mjs" --out "$run/review/A")
node evaluation/gallery.mjs "$run/review"
```

El recorrido conserva la ventana de 800 px de alto. Sin Playwright, captura esos momentos a mano: `A/01-1280.png`, `A/01-375.png`, `A/01-1280-dark.png`, `A/01-375-dark.png`, luego `02`, etc. Comprueba también el espacio con el copilot acoplado cuando exista (`--docked` en una captura de rutas aparte).

## 3. Revisar y corregir

Entrega únicamente `$run/review/` a otra persona o sesión sin contexto: `review.md` es la instrucción, `brief.md` y los PNG son la evidencia; `index.html` los agrupa sin servidor. No incluyas la aplicación, el recorrido, las justificaciones ni el informe del autor. Si no hay segunda lectura, deja «revisión independiente pendiente».

Devuelve el problema observado al autor. Tras corregirlo, repite los dos comandos cambiando `A` por `B`, con los mismos datos, momentos y gestos. Conserva A. La galería empareja ambas series y avisa si falta una variante. Contrasta el efecto en cada tamaño y tema; registra qué mejoró y qué falta comprobar fuera del paquete. No conviertas la solución de un caso en una regla general.

## 4. El examen de la guía

Una guía se aprende sus propios casos: mejora en ellos y hace todos los productos iguales. Por eso un cambio en `AGENTS.md`, `registry/`, los ejemplos o las comprobaciones se mide así, antes y después:

1. **Tres encargos abiertos** (del 12 al 14 y el 17) y **al menos uno reservado** (el 15, el 16 y del 18 al 20), cada uno en su copia y en una sesión nueva. Quien escribe la guía no abre los reservados ni nombra sus oficios en ella. Uno que se haya usado para escribir una regla deja de estar reservado: se pasa a los abiertos y se escribe otro.
2. **Variedad**: `bun run design:variety <app> <app> <app> <app>`. Ninguna pareja llega a 0,5. Mira también los anchos: un producto entero a `full` es que nadie eligió. Pon las primeras pantallas en una fila y tapa las palabras: ¿se sabe qué negocio es cada uno?
3. **Calidad**: la lectura independiente de la sección 3, sin decirle cuál es de antes y cuál de después.
4. **Entra** solo si la calidad sube y la variedad no baja, también en el reservado. Si solo mejoran los abiertos, se ha aprendido el examen.

**Una corrección se hace regla cuando el mismo fallo sale en tres productos de oficios distintos.** Hasta entonces se arregla en su pieza o en su producto. Y una regla que nombra un oficio, un color o una composición concreta no es una regla: es un ejemplo.
