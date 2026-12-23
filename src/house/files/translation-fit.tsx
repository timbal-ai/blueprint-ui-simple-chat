import { useLayoutEffect, useRef, useState } from "react";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { useFileAction, withUndo, type FilePiece, type Write } from "./actions";
import { characters } from "./document-model";
import { FileActions, Workspace } from "./workspace";

export interface TranslationFitProps extends FilePiece {
  original: string;
  translation: string;
  limit: number;
  width: number;
  onSave: Write<string>;
}

export function TranslationFit({ original, translation, limit, width, onSave, ...props }: TranslationFitProps) {
  const { common, fit: say } = words.work.files;
  const [text, setText] = useState(translation);
  const [saved, setSaved] = useState(translation);
  const [wide, setWide] = useState(false);
  const { busy, run } = useFileAction();
  const face = useRef<HTMLSpanElement>(null);
  const count = characters(text);
  const issue = count > limit ? say.over : wide || width <= 0 ? say.long : "";
  useLayoutEffect(() => {
    const span = face.current!;
    const button = span.closest("button")!;
    function measure() {
      const style = getComputedStyle(button);
      setWide(span.getBoundingClientRect().width + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) > width);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(span);
    return () => observer.disconnect();
  }, [text, width]);
  function save() {
    return run(async () => {
      await onSave(text);
      setSaved(text);
      withUndo(common.saved, () => run(async () => {
        await onSave(saved);
        setSaved(saved);
        setText(current => current === text ? saved : current);
      }));
    });
  }
  return (
    <Workspace {...props} busy={busy} meta={`${say.width} · ${num(width)} px`}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-sunken p-4">
        <span className="text-ink-secondary">{original}</span>
        <Button aria-disabled tabIndex={-1} aria-label={text || common.preview} style={{ width }} className="pointer-events-none h-auto! min-h-9! max-w-full overflow-hidden">
          <span ref={face} aria-hidden className="invisible absolute whitespace-pre">{text}</span>
          <span className="whitespace-pre-wrap wrap-anywhere">{text}</span>
        </Button>
      </div>
      <Input label={say.translation} value={text} onValueChange={setText} />
      <div className="space-y-2">
        <div className="h-1 overflow-hidden rounded-full bg-fill">
          <div className={cn("h-full", issue ? "bg-destructive" : "bg-brand")} style={{ width: `${limit > 0 ? Math.min(100, count / limit * 100) : 0}%` }} />
        </div>
        <p role="status" className="flex justify-between gap-2 text-xs text-ink-secondary tabular-nums">
          <span className={issue ? "text-destructive" : undefined}>{issue || (text.trim() && say.fits)}</span>{num(count)} / {num(limit)}
        </p>
      </div>
      <FileActions><Button disabled={!!issue || !text.trim() || text === saved} onClick={save}>{common.save}</Button></FileActions>
    </Workspace>
  );
}
