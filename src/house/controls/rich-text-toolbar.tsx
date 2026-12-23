import { FieldChevron, Link, List, ListChecks, OrderedList, UndoArrow } from "@/house/icons";
import { words } from "@/house/locale";
import { useMediaQuery } from "@/lib/use-media-query";
import { FieldMenu } from "./field-menu";
import type { FormatAction } from "./markdown-model";
import "@/styles/field-parts.css";

export interface RichTextToolbarProps {
  onFormat: (action: FormatAction) => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onAsk?: () => void;
  compact?: boolean;
}

export function RichTextToolbar({ onFormat, onUndo, onRedo, onAsk, compact }: RichTextToolbarProps) {
  const t = words.parts.fields.editor;
  const phone = useMediaQuery("(max-width: 639px)");
  const tools = {
    bold: <strong>B</strong>, italic: <em>I</em>, strike: <s>S</s>, code: <code>{"<>"}</code>,
    link: <Link />, list: <List />, ordered: <OrderedList />, task: <ListChecks />,
  };
  const actions: (keyof typeof tools)[] = compact || phone ? ["bold", "italic", "link", "list", "code"] : ["bold", "italic", "strike", "code", "link", "list", "ordered", "task"];
  const styles: FormatAction[] = ["paragraph", "heading", "quote"];
  if (phone) styles.push("strike", "ordered", "task");
  const button = "grid size-8 place-items-center rounded-full hover:bg-fill disabled:opacity-40 [&_svg]:size-4";
  return <div className="field-parts flex flex-wrap items-center text-body text-ink-secondary" role="group" aria-label={t.format}>
    {!compact && <FieldMenu width={165} triggerLabel={t.format} triggerClassName="inline-flex h-8 items-center justify-center gap-2 rounded-full px-2 hover:bg-fill"
      trigger={<>{!phone && t.format}<FieldChevron className="size-4" aria-hidden /></>}
      groups={[{ items: styles.map(id => ({ id, label: t[id], onSelect: () => onFormat(id) })) },
        { items: phone ? [{ id: "undo", label: t.undo, disabled: !onUndo, onSelect: onUndo },
          { id: "redo", label: t.redo, disabled: !onRedo, onSelect: onRedo },
          ...(onAsk ? [{ id: "ask", label: t.ask, onSelect: onAsk }] : [])] : [] }]} />}
    {actions.map(action => <button type="button" className={button} key={action} aria-label={t[action]}
      onMouseDown={e => e.preventDefault()} onClick={() => onFormat(action)}>{tools[action]}</button>)}
    {!compact && !phone && <>
      <button type="button" className={button} aria-label={t.undo} disabled={!onUndo} onClick={onUndo}><UndoArrow /></button>
      <button type="button" className={button} aria-label={t.redo} disabled={!onRedo} onClick={onRedo}><UndoArrow className="-scale-x-100" /></button>
      {onAsk && <button type="button" className="rounded-full px-2 py-1.5 text-xs font-medium hover:bg-fill" onClick={onAsk}>{t.ask}</button>}
    </>}
  </div>;
}
