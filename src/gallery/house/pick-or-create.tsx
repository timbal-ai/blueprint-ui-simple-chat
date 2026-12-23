import { useRef, useState } from "react";

import { clients, quote } from "@/gallery/screens/quote-data";
import { words } from "@/house/locale";
import { PickOrCreate } from "@/house/menu/pick-or-create";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { toast } from "@/house/controls/toast";

/** The editor lives beside its field. A new studio belongs only to this draft. */
export function QuoteContact() {
  const [options, setOptions] = useState(clients);
  const [selected, setSelected] = useState<string | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const label = draft?.trim() ?? "";
  const duplicate = !!label && options.some((item) => item.label.toLowerCase() === label.toLowerCase());

  function finish() {
    setDraft(null);
    trigger.current?.focus();
  }
  function add() {
    if (!label || duplicate) return;
    const value = crypto.randomUUID();
    setOptions([{ value, label }, ...options]);
    setSelected(value);
    finish();
    toast(quote.added, {
      id: "draft-client",
      action: {
        label: words.confirm.undo,
        onClick: () => {
          setOptions((previous) => previous.filter((option) => option.value !== value));
          setSelected((current) => current === value ? selected : current);
        },
      },
    });
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <PickOrCreate
        ref={trigger}
        label={quote.contact}
        placeholder={quote.search}
        options={options}
        value={selected}
        onValueChange={(value) => { setSelected(value); setDraft(null); }}
        create={{ label: quote.create, onCreate: setDraft }}
      />
      {draft !== null && (
        <form
          className="grid min-w-0 gap-2"
          onSubmit={(event) => { event.preventDefault(); add(); }}
          onKeyDown={(event) => { if (event.key === "Escape") finish(); }}
        >
          <Input label={quote.client} autoFocus value={draft} onValueChange={setDraft} error={duplicate ? quote.duplicate : undefined} />
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" size="sm" disabled={!label || duplicate}>{quote.add}</Button>
            <Button size="sm" variant="ghost" onClick={finish}>{words.confirm.cancel}</Button>
          </div>
        </form>
      )}
    </div>
  );
}

/** Keep the open example clear of the source listing below the sample. */
export default function ContactSample() {
  return <div className="mx-auto min-h-112 w-full max-w-70"><QuoteContact /></div>;
}
