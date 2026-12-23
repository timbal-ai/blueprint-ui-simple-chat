import { useLayoutEffect, useRef, useState } from "react";
import { characters } from "./document-model";
import { Languages } from "@/house/icons";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { useFileAction, withUndo, type FilePiece, type Write } from "./actions";

import { FileActions, Workspace } from "./workspace";

export interface TranslationFitProps extends FilePiece {
  original: string;
  sourceLocale?: string;
  targetLocale?: string;
  translation: string;
  limit: number;
  width: number;
  onSave: Write<string>;
}

export function TranslationFit({
  original,
  sourceLocale,
  targetLocale,
  translation,
  limit,
  width,
  onSave,
  ...props
}: TranslationFitProps) {
  const { common, fit: say } = words.work.files;
  const [text, setText] = useState(translation);
  const [saved, setSaved] = useState(translation);

  const { busy, run } = useFileAction();
  const [wide, setWide] = useState(false);
  const count = characters(text);
  const issue = count > limit ? say.over : wide || width <= 0 ? say.long : "";
  function save() {
    return run(async () => {
      await onSave(text);
      setSaved(text);
      withUndo(common.saved, () =>
        run(async () => {
          await onSave(saved);
          setSaved(saved);
          setText((current) => (current === text ? saved : current));
        }),
      );
    });
  }
  return (
    <Workspace
      {...props}
      attention={!!issue}
      icon={<Languages />}
      busy={busy}
      meta={!text.trim() ? say.empty : count > limit ? `${say.extra} · ${num(count - limit)}` : issue || say.fits}
    >
      <div className="grid items-start gap-4 @xl:grid-cols-2">
        <Face title={say.source} locale={sourceLocale} value={original} limit={limit} width={width} />
        <Face
          title={say.translation}
          locale={targetLocale}
          value={text}
          limit={limit}
          width={width}
          change={setText}
          measure={setWide}
        />
      </div>
      <FileActions>
        <span className="mr-auto text-xs text-ink-secondary">
          {say.width} · {num(width)} px · {!text.trim() ? say.empty : issue || `${say.left}: ${num(limit - count)}`}
        </span>
        <Button disabled={!!issue || !text.trim() || text === saved} onClick={save}>
          {say.save}
        </Button>
      </FileActions>
    </Workspace>
  );
}

function Face({
  title,
  locale,
  value,
  limit,
  width,
  change,
  measure,
}: {
  title: string;
  locale?: string;
  value: string;
  limit: number;
  width: number;
  change?: (next: string) => void;
  measure?: (wide: boolean) => void;
}) {
  const say = words.work.files.fit;
  const face = useRef<HTMLSpanElement>(null);
  const [capacity, setCapacity] = useState(limit);
  const letters = Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(value), (part) => part.segment);
  const count = letters.length;
  const fits = Math.max(0, Math.min(limit, capacity));
  const issue = !value.trim()
    ? say.empty
    : count > limit
      ? `${say.extra}: ${num(count - limit)}`
      : count > capacity
        ? say.long
        : "";
  useLayoutEffect(() => {
    const span = face.current!;
    const button = span.closest("button")!;
    function check() {
      const style = getComputedStyle(button);
      const max = width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const start = span.getBoundingClientRect().left;
      const count = Array.from(span.children).filter((child) => child.getBoundingClientRect().right - start <= max).length;
      setCapacity(count);
      measure?.(count < span.children.length);
    }
    check();
    const observer = new ResizeObserver(check);
    observer.observe(span);
    return () => observer.disconnect();
  }, [value, width, measure]);
  return (
    <div className="min-w-0 space-y-3 rounded-2xl bg-surface-sunken p-4">
      <p className="flex flex-wrap justify-between gap-2 text-heading font-medium">
        {title}
        <span className="text-xs font-normal text-ink-secondary">{locale}</span>
      </p>
      {change ? (
        <Input aria-label={title} value={value} onValueChange={change} error={issue || undefined} />
      ) : (
        <p className="flex min-h-10 items-center text-sm font-medium text-ink">{value}</p>
      )}
      <div className="space-y-2">
        <p role="status" className="flex justify-between gap-2 text-xs tabular-nums">
          {issue || `${say.fits} · ${say.left}: ${num(limit - count)}`}
          <span>
            {num(count)} / {num(limit)}
          </span>
        </p>
        <div className="h-1 overflow-hidden rounded-full bg-fill">
          <div
            className={cn("h-full", issue ? "bg-destructive" : "bg-ink-secondary")}
            style={{ width: `${limit > 0 ? Math.min(100, (100 * count) / limit) : 0}%` }}
          />
        </div>
      </div>
      <div className="flex items-center">
        <Button
          aria-disabled
          tabIndex={-1}
          aria-label={value || title}
          style={{ width }}
          className="pointer-events-none relative max-w-full shrink-0 overflow-hidden"
        >
          <span ref={face} aria-hidden className="invisible absolute left-0 whitespace-pre">
            {letters.map((letter, i) => (
              <span key={i}>{letter}</span>
            ))}
          </span>
          {letters.slice(0, fits).join("")}
        </Button>
        <span className="min-w-0 text-destructive whitespace-pre-wrap">{letters.slice(fits).join("")}</span>
      </div>
    </div>
  );
}
