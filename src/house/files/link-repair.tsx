import { useState } from "react";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { useFileAction, withUndo, type FilePiece, type Write } from "./actions";
import { toggle } from "./document-model";
import { FileActions, Workspace } from "./workspace";

export interface Reference { id: string; before: string; anchor: string; after: string; href: string }
export interface LinkRepairProps extends FilePiece {
  references: readonly Reference[];
  retired: string;
  replacement: string;
  /** Update these references atomically, provided they still point to `from`. */
  onChange: Write<{ ids: string[]; from: string; to: string }>;
}

export function LinkRepair({ references, retired, replacement, onChange, ...props }: LinkRepairProps) {
  const { common, links: say } = words.work.files;
  const [selection, setSelection] = useState<string[]>([]);
  const { busy, run } = useFileAction();
  const matches = references.filter(row => row.href === retired);
  const ids = matches.filter(row => selection.includes(row.id)).map(row => row.id);
  const target = safeHref(replacement);
  const valid = target && target !== retired;
  function apply() {
    if (!valid) return;
    return run(async () => {
      await onChange({ ids, from: retired, to: target });
      setSelection([]);
      withUndo(say.changed, () => run(() => onChange({ ids, from: target, to: retired })));
    });
  }
  return (
    <Workspace {...props} busy={busy}>
      <div className="grid gap-3 @md:grid-cols-2">
        <p><span className="block text-xs text-ink-secondary">{say.old}</span>{retired}</p>
        <p><span className="block text-xs text-ink-secondary">{say.next}</span>
          {valid ? <a href={safeHref(target) ?? undefined} rel="noopener noreferrer" target="_blank" className="underline underline-offset-2">{target}</a> : say.invalid}
        </p>
      </div>
      <div className="flex flex-col divide-y divide-hairline">
        {matches.map(row => (
          <Checkbox key={row.id} checked={selection.includes(row.id)} onCheckedChange={() => setSelection(toggle(selection,row.id))}
            className="min-h-11 py-3" label={<>{row.before}<span className="font-medium underline decoration-brand underline-offset-2">{row.anchor}</span>{row.after}</>} />
        ))}
        {!matches.length && common.empty}
      </div>
      <FileActions><Button disabled={!ids.length || !valid} onClick={apply}>{say.change}</Button></FileActions>
    </Workspace>
  );
}
