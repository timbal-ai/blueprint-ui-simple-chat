import { useState } from "react";

import { config } from "@/app/config";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { Textarea } from "@/stacks/ui/textarea";

const es = config.locale === "es";

/**
 * @job Prepare a print brief.
 * @see The edition and its print notes.
 * @act Preview the brief, then return to edit it.
 */
export default function BriefScreen() {
  const [edition, setEdition] = useState(es ? "Atlas de formas" : "Atlas of shapes");
  const [notes, setNotes] = useState(es ? "Cubierta mate, papel natural." : "Matte cover, uncoated stock.");
  const [review, setReview] = useState(false);

  return (
    <PageBody width="form" className="gap-4">
      <ScreenHeader />
      {review ? (
        <section aria-live="polite" className="flex flex-col gap-2 wrap-anywhere">
          <h2 className="text-heading font-semibold text-ink">{edition}</h2>
          <p className="whitespace-pre-wrap text-body text-ink-secondary">{notes}</p>
        </section>
      ) : (
        <>
          <Input label={es ? "Edición" : "Edition"} value={edition} onValueChange={setEdition} />
          <Textarea label={es ? "Notas de impresión" : "Print notes"} value={notes} onValueChange={setNotes} />
          <details>
            <summary className="text-body text-ink-secondary">{es ? "Guía de preparación" : "Preparation guide"}</summary>
            <p className="mt-3">{es ? "Incluye el tamaño final y el tipo de encuadernación." : "Specify the trim size and binding."}</p>
            <details className="mt-3 pl-5">
              <summary className="text-body text-ink-secondary">
                {es ? "Cómo preparar las ilustraciones que llegan hasta el borde exterior de la página" : "How to prepare illustrations that extend to the outer edge of the page"}
              </summary>
              <p className="mt-2">{es ? "Extiende el fondo más allá de la línea de corte." : "Extend the background past the trim line."}</p>
            </details>
          </details>
        </>
      )}
      <footer data-slot="page-foot" className="-mx-(--sheet-pad) mt-auto flex items-center gap-3 border-t border-hairline px-(--sheet-pad) py-3">
        <Button variant="secondary" size="xl" disabled={!review} onClick={() => setReview(false)}>{es ? "Atrás" : "Back"}</Button>
        {!review && (
          <Button size="xl" className="flex-1" disabled={!edition.trim()} onClick={() => setReview(true)}>
            {es ? "Siguiente" : "Next"}
          </Button>
        )}
      </footer>
    </PageBody>
  );
}
