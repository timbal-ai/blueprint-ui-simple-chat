import { StatusBadge } from "@/house/state/status-badge";
import { GlyphButton } from "@/house/controls/glyph-button";
import { Keycap } from "@/house/menu/keycap";
import { BlockHeader } from "@/house/layout/block-header";
import { Check, TriangleAlert, Trash, Copy } from "@/house/icons";
import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/stacks/ui/button";
import { Avatar } from "@/stacks/ui/avatar";
import { Select } from "@/house/controls/select";
import { uploadError } from "@/house/controls/file-upload-model";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import { dayMonthYear, num } from "@/house/format";
import { useImage } from "./preferences";
const s = words.work.access.prefs;
export function PermissionMark({ ok, review = false, decorative }: { ok: boolean; review?: boolean; decorative?: boolean }) {
  const g = words.work.access.guidance;
  return (
    <span
      aria-hidden={decorative}
      role="img"
      aria-label={ok ? g.yes : review ? words.work.access.protection.review : g.no}
      className={
        ok
          ? "grid size-4 shrink-0 place-items-center rounded-full bg-ink-secondary text-card"
          : review
            ? "grid size-4 shrink-0 place-items-center text-ink"
            : "size-4 shrink-0 rounded-full border border-ink-tertiary"
      }
    >
      {ok ? <Check className="size-3" /> : review ? <TriangleAlert className="size-4" /> : null}
    </span>
  );
}
export function CopyGlyph({ value, label }: { value: string; label: string }) {
  return (
    <GlyphButton
      label={`${words.work.access.keys.copy} · ${label}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          toast.success(s.copied);
        } catch {
          toast.error(words.confirm.failed);
        }
      }}
    >
      <Copy />
    </GlyphButton>
  );
}
interface PanelProps {
  mark: ReactNode;
  changes?: string[];
  title: string;
  detail?: string;
  aside: ReactNode;
  children: ReactNode;
  tabs?: { label: string; icon: ReactNode }[];
  index?: number;
  select?: (i: number) => void;
  right?: boolean;
  saveInAside?: boolean;
  saveShortcut?: boolean;
  footer?: ReactNode;
  actions?: ReactNode;
  savedAt?: string;
  invalid?: boolean;
  form?: { count: number; busy: boolean; discard: () => void; commit: () => Promise<void> };
}
export function PreferencePanel({
  title,
  mark,
  changes,
  detail,
  aside,
  children,
  tabs,
  index = 0,
  select,
  right,
  saveInAside,
  saveShortcut,
  footer,
  actions,
  savedAt,
  form,
  invalid,
}: PanelProps) {
  const disabled = invalid || form?.busy;
  const mac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
  useEffect(() => {
    if (!saveShortcut || !form?.count) return;
    const save = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.shiftKey ||
        event.altKey ||
        !(mac ? event.metaKey : event.ctrlKey) ||
        event.key.toLowerCase() !== "s"
      )
        return;
      event.preventDefault();
      if (!event.repeat && !disabled) void form.commit();
    };
    window.addEventListener("keydown", save);
    return () => window.removeEventListener("keydown", save);
  }, [saveShortcut, form, disabled, mac]);
  const saveBar = !!form?.count && (
    <div
      className={
        saveInAside
          ? "mt-auto flex flex-wrap items-center gap-2 rounded-xl border border-hairline bg-card p-3"
          : "mt-auto flex flex-wrap items-center gap-2 rounded-xl border border-hairline bg-surface-sunken p-3"
      }
    >
      <span className="mr-auto text-ink-secondary" role="status">
        <StatusBadge progress="partial">{num(form.count)}</StatusBadge> {s.dirty}
        {changes?.length ? <span className="mt-1 block text-xs text-ink-secondary">{changes.join(" · ")}</span> : null}
      </span>
      <div className="ml-auto flex items-center gap-2">
        <Button variant="outline" disabled={form.busy} onClick={form.discard}>
          {s.discard}
        </Button>
        <Button
          aria-keyshortcuts={saveShortcut ? (mac ? "Meta+S" : "Control+S") : undefined}
          disabled={disabled}
          loading={form.busy}
          onClick={() => void form.commit()}
        >
          {s.save}
          {saveShortcut && (
            <span aria-hidden className="ml-1 inline-flex gap-1 align-middle">
              <Keycap label={mac ? "⌘" : "Ctrl"} keyName={mac ? "Meta" : "Control"} />
              <Keycap label="S" keyName="s" />
            </span>
          )}
        </Button>
      </div>
    </div>
  );
  return (
    <section
      aria-label={title}
      className="@container w-full min-w-0 space-y-5 text-body text-ink wrap-anywhere max-sm:[&_button:not([role=switch])]:min-h-11! max-sm:[&_button[role=switch]]:relative max-sm:[&_button[role=switch]]:after:absolute max-sm:[&_button[role=switch]]:after:-inset-3 max-sm:[&_.form-field]:min-h-11! max-sm:[&_.choice-segments]:h-12! [&_.settings-choice]:px-0 [&_button]:max-w-full"
      onKeyDown={(e) => {
        if (!saveShortcut && form?.count && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
          e.preventDefault();
          if (!disabled) void form.commit();
        }
      }}
    >
      <BlockHeader className="items-center" title={title} mark={mark} line={detail} aside={actions} />{" "}
      <div className="rounded-2xl bg-card shadow-(--shadow-surface)">
        <div className="flex min-w-0 flex-col @2xl:flex-row">
          {tabs && select && (
            <div className="p-4 pb-0 @2xl:hidden">
              <Select
                aria-label={title}
                options={tabs.map((x, i) => ({ value: String(i), label: x.label }))}
                value={String(index)}
                onValueChange={(v) => select(Number(v))}
              />
            </div>
          )}
          <aside
            data-right={right}
            className="order-last flex min-w-0 flex-col gap-5 rounded-b-2xl bg-surface-sunken p-4 @2xl:order-first @2xl:w-1/3 @2xl:max-w-72 @2xl:rounded-none @2xl:rounded-l-2xl @2xl:data-[right=true]:order-last @2xl:data-[right=true]:rounded-l-none @2xl:data-[right=true]:rounded-r-2xl"
          >
            {tabs && select && (
              <div className="hidden border-b border-hairline pb-4 @2xl:block">
                {tabs.map((x, i) => (
                  <button
                    key={x.label}
                    aria-pressed={index === i}
                    onClick={() => select(i)}
                    className="flex w-full items-center gap-2 rounded-xl border border-transparent px-3 py-2 text-start text-ink-secondary hover:bg-fill aria-pressed:border-hairline aria-pressed:bg-card aria-pressed:font-medium aria-pressed:text-ink [&_svg]:size-4"
                  >
                    {x.icon}
                    {x.label}
                  </button>
                ))}
              </div>
            )}
            {aside}
            {saveInAside && saveBar}
            {savedAt && !(saveInAside && form?.count) && (
              <p className="mt-auto text-xs text-ink-secondary">
                {s.saved} · {dayMonthYear(savedAt)}
              </p>
            )}
          </aside>
          <div className="flex min-w-0 flex-1 flex-col gap-5 p-4 @2xl:p-6">
            {tabs && <h3 className="hidden text-heading font-medium @2xl:block">{tabs[index]?.label}</h3>}
            <fieldset
              disabled={form?.busy}
              className="min-w-0 space-y-4 [&_label:not(:has(input))]:text-sm [&_label:not(:has(input))]:font-medium [&_label:not(:has(input))]:text-ink"
            >
              {children}
            </fieldset>
            {!saveInAside && saveBar}
          </div>
        </div>
        {footer && <div className="border-t border-hairline px-4 py-5 @2xl:px-6">{footer}</div>}
      </div>
    </section>
  );
}
export function Picture({
  name,
  file,
  change,
  square = false,
}: {
  name: string;
  file?: File | null;
  change: (v: File | null) => void;
  square?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null),
    src = useImage(file),
    max = square ? 2 : 5,
    accept = square ? "image/jpeg,image/png,image/webp,image/svg+xml" : "image/jpeg,image/png,image/webp";
  function choose(f?: File) {
    if (!f) return;
    const problem = uploadError(f, accept, max * 1024 * 1024);
    if (problem) toast.error(problem);
    else change(f);
  }
  return (
    <div
      className="flex flex-wrap items-center gap-3"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        choose(e.dataTransfer.files[0]);
      }}
    >
      <Avatar name={name} src={src} shape={square ? "square" : "circle"} size="xl" />
      <input
        ref={ref}
        hidden
        type="file"
        accept={accept}
        onChange={(e) => {
          choose(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => ref.current?.click()}>
            {s.upload}
          </Button>
          {file && (
            <GlyphButton label={s.remove} onClick={() => change(null)}>
              <Trash />
            </GlyphButton>
          )}
        </div>
        <p className="mt-2 text-xs text-ink-secondary">
          {s.image}
          {square ? " · SVG" : ""} · {num(max)} MB
        </p>
      </div>
    </div>
  );
}
