import { useEffect, useRef, useState } from "react";

import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Dialog } from "@/house/controls/dialog";
import { Input } from "@/stacks/ui/input";

/**
 * The bar that says a screen differs from what was saved, after the one in
 * the reference's admin: a dark capsule with "Unsaved changes", Discard (back to the
 * saved state) and Save as (names a new saved state). It shows only while
 * `dirty`. Put it in the header with `ScreenHeader`'s `status`.
 *
 * Where the state is saved is the caller's: `onSave` gets the name, and `note`
 * says where it goes, under the field the person types it in.
 */
export function UnsavedBar({
  dirty,
  onDiscard,
  onSave,
  note,
  defaultName = "",
  label = words.views.unsaved,
  saveLabel = words.views.saveAs,
}: {
  dirty: boolean;
  onDiscard: () => void;
  /** Reject to keep the dialog open with what was typed. */
  onSave: (name: string) => void | Promise<void>;
  /** Where it is kept, said where the person saves ("Kept in this browser"). */
  note?: string;
  defaultName?: string;
  label?: string;
  saveLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(defaultName);
  const [error, setError] = useState<string | null>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) field.current?.focus();
  }, [open]);

  if (!dirty && !open) return null;

  const start = () => {
    setName(defaultName);
    setError(null);
    setOpen(true);
  };

  const save = async () => {
    const text = name.trim();
    if (!text) {
      setError(words.views.nameIt);
      throw new Error("empty");
    }
    await onSave(text);
  };

  return (
    <>
      {dirty ? (
        // Dark in both themes, as the reference: the controls inside take the dark face.
        <div role="status" className="dark flex h-9 max-w-full items-center gap-1 rounded-full bg-sidebar py-1 pr-1 pl-3.5 text-ink shadow-(--shadow-overlay)">
          <span className="min-w-0 truncate pr-2 text-xs font-medium whitespace-nowrap">{label}</span>
          <Button variant="secondary" size="xs" onClick={onDiscard}>
            {words.views.discard}
          </Button>
          <Button variant="primary" size="xs" onClick={start}>
            {saveLabel}
          </Button>
        </div>
      ) : null}
      <Dialog
        open={open}
        onOpenChange={setOpen}
        size="sm"
        icon={null}
        title={words.views.saveTitle}
        confirmLabel={words.views.save}
        cancelLabel={words.views.cancel}
        onConfirm={save}
        onCancel={() => setOpen(false)}
      >
        <Input
          ref={field}
          label={words.views.name}
          value={name}
          onValueChange={(value) => {
            setName(value);
            setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void save().then(() => setOpen(false), () => {});
            }
          }}
          error={error ?? undefined}
          hint={note}
        />
      </Dialog>
    </>
  );
}
