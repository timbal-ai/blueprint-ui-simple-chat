import { useState } from "react";
import { Input } from "@/stacks/ui/input";
import { Link, Check, History } from "@/house/icons";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { useFileAction, withUndo, type FilePiece, type Write } from "./actions";
import { toggle } from "./document-model";
import { FileActions, Workspace } from "./workspace";

export interface Reference {
  id: string;
  section?: string;
  before: string;
  anchor: string;
  after: string;
  href: string;
}
export interface LinkRepairProps extends FilePiece {
  references: readonly Reference[];
  retired: string;
  replacement: string;
  oldTitle?: string;
  newTitle?: string;
  /** Update these references atomically, provided they still point to `from`. */
  onChange: Write<{ ids: string[]; from: string; to: string }>;
}

export function LinkRepair({ references, retired, replacement, oldTitle, newTitle, onChange, ...props }: LinkRepairProps) {
  const { common, links: say } = words.work.files;
  const [selection, setSelection] = useState<string[]>([]);
  const { busy, run } = useFileAction();
  const matches = references.filter((row) => row.href === retired);
  const ids = matches.filter((row) => selection.includes(row.id)).map((row) => row.id);
  const [draft, setDraft] = useState(replacement);
  const target = safeHref(draft.trim());
  const usable =
    target &&
    !/\s/.test(target) &&
    (/^https?:\/\//i.test(target) ? URL.canParse(target) : target.startsWith("/") || target === replacement);
  const valid = usable && target !== retired;
  function apply() {
    if (!valid) return;
    return run(async () => {
      await onChange({ ids, from: retired, to: target });
      setSelection([]);
      withUndo(say.changed, () => run(() => onChange({ ids, from: target, to: retired })));
    });
  }
  return (
    <Workspace
      {...props}
      attention={!!matches.length}
      busy={busy}
      icon={<Link />}
      meta={`${say.review} · ${num(matches.length)}`}
    >
      <div className="grid gap-4 rounded-2xl bg-surface-sunken p-4 @lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <p className="text-body font-medium">{say.old}</p>
          <p className="rounded-lg bg-card px-3 py-2 font-mono text-xs">{retired}</p>
          <p className="text-xs text-ink-secondary">{oldTitle}</p>
        </div>
        <div className="min-w-0 space-y-2">
          <Input label={say.next} value={draft} clearable validation={valid ? "success" : "error"} onValueChange={setDraft} />
          {valid ? (
            <a
              href={safeHref(target) ?? undefined}
              rel="noopener noreferrer"
              target="_blank"
              className="text-xs text-ink-secondary underline underline-offset-2"
            >
              {target === replacement && newTitle ? newTitle : target}
            </a>
          ) : (
            <span role="alert" className="text-xs text-destructive">
              {say.invalid}
            </span>
          )}
        </div>
      </div>
      <div className="divide-y divide-hairline">
        <div className="flex min-h-11 items-center gap-4 px-3 text-xs text-ink-secondary">
          <Checkbox
            aria-label={say.all}
            className="items-center! max-sm:min-h-11 max-sm:min-w-11"
            disabled={!matches.length}
            checked={!ids.length ? false : ids.length === matches.length || "mixed"}
            onCheckedChange={(value) => setSelection(value ? matches.map((row) => row.id) : [])}
          />
          <span className="flex-1">{say.section}</span>
          <span className="hidden w-1/4 @2xl:block">{say.url}</span>
          <span className="hidden w-36 @2xl:block">{say.status}</span>
        </div>
        {references.map((row) => {
          const pending = row.href === retired;
          const checked = ids.includes(row.id);
          return (
            <div
              key={row.id}
              data-selected={checked}
              className="relative flex flex-col gap-2 rounded-lg px-3 py-4 hover:bg-fill-hover data-[selected=true]:bg-surface-sunken @2xl:flex-row @2xl:items-center @2xl:gap-4"
            >
              <Checkbox
                disabled={!pending}
                checked={checked}
                onCheckedChange={() => setSelection(toggle(selection, row.id))}
                className="min-h-11 flex-1 items-center! gap-4! after:absolute after:inset-0"
                label={
                  <>
                    <span className="mb-1 block text-sm font-medium text-ink">{row.section}</span>
                    {row.before}
                    <span className="underline underline-offset-2">{row.anchor}</span>
                    {row.after}
                  </>
                }
              />
              <span className="font-mono text-xs text-ink-secondary @2xl:w-1/4">
                {row.href.replace(/^https?:\/\/[^/]+/, "") || row.href}
              </span>
              <span className="flex items-center gap-2 text-xs @2xl:w-36">
                {pending ? <History className="size-4" /> : <Check className="size-4" />}
                {pending ? say.review : say.changed}
              </span>
            </div>
          );
        })}
        {!references.length && common.empty}
      </div>
      <FileActions>
        <span className="mr-auto text-xs text-ink-secondary">
          {!matches.length ? say.changed : ids.length && valid ? `${num(ids.length)} → ${target}` : say.choose}
        </span>
        <Button disabled={!ids.length || !valid} onClick={apply}>
          {say.change}
          {!!ids.length && ` · ${num(ids.length)}`}
        </Button>
      </FileActions>
    </Workspace>
  );
}
