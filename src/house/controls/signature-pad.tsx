import { useRef, useState, type PointerEvent } from "react";
import { dateTime } from "@/house/format";
import { UndoArrow } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { SegmentedControl } from "./segmented-control";
import { exportInk, inkPaths, type InkPoint } from "./signature-ink";
import { toast } from "./toast";
import "@/styles/field-parts.css";

export interface SignaturePadProps {
  onExport: (svg: string, signedAt: string) => void | Promise<void>;
}

export function SignaturePad({ onExport }: SignaturePadProps) {
  const t = words.parts.fields.signature;
  const [mode, setMode] = useState("draw");
  const [name, setName] = useState("");
  const [strokes, setStrokes] = useState<InkPoint[][]>([]);
  const [signed, setSigned] = useState("");
  const [pending, setPending] = useState(false);
  const ink = useRef<SVGSVGElement>(null);
  const drawing = mode === "draw";
  const empty = drawing ? !strokes.length : !name.trim();
  function clear(undo = false) {
    if (drawing) setStrokes(prev => undo ? prev.slice(0, -1) : []);
    else setName("");
    setSigned("");
  }
  function mark(event: PointerEvent<HTMLDivElement>, start: boolean) {
    if (!drawing || !event.isPrimary || !ink.current) return;
    const pad = event.currentTarget;
    if (start) pad.setPointerCapture(event.pointerId);
    if (!pad.hasPointerCapture(event.pointerId)) return;
    const box = ink.current.getBoundingClientRect();
    const point = {
      x: Math.round((event.clientX - box.left) * 600 / box.width),
      y: Math.round((event.clientY - box.top) * 180 / box.height),
      pressure: event.pointerType === "pen" ? event.pressure : undefined,
      time: event.timeStamp,
    };
    setSigned("");
    setStrokes(prev => start ? [...prev, [point]] : [...prev.slice(0, -1), [...(prev.at(-1) ?? []), point]]);
  }
  async function submit() {
    if (!ink.current || pending || empty) return;
    const now = new Date().toISOString();
    setPending(true);
    try {
      await onExport(exportInk(ink.current), now);
      setSigned(now);
    } catch {
      toast.error(t.failed);
    } finally {
      setPending(false);
    }
  }
  return <div className="field-parts space-y-3 text-body" inert={pending}>
    <div className="flex flex-wrap items-center justify-between gap-1">
      <SegmentedControl size="sm" aria-label={t.label} value={mode} onValueChange={value => { setMode(value); setSigned(""); }}
        options={[{ value: "draw", label: t.draw }, { value: "type", label: t.type }]} />
      <div className="flex items-center">
        {drawing && <button type="button" className="grid size-8 place-items-center rounded-full hover:bg-fill disabled:opacity-40"
          aria-label={t.undo} disabled={empty} onClick={() => clear(true)}><UndoArrow aria-hidden className="size-4" /></button>}
        <button type="button" className="rounded-full px-2 py-1 hover:bg-fill disabled:opacity-40" disabled={empty} onClick={() => clear()}>{t.clear}</button>
      </div>
    </div>
    {!drawing && <div className="form-field field-part flex px-3">
      <input aria-label={t.name} placeholder={t.name} className="w-full" value={name} maxLength={60}
        onChange={e => { setName(e.target.value); setSigned(""); }} />
    </div>}
    <div role="group" aria-label={t.label} tabIndex={drawing ? 0 : undefined}
      className="field-part form-field relative touch-none select-none overflow-hidden"
      onKeyDown={event => {
        if (event.key === "Delete") clear();
        if ((event.ctrlKey || event.metaKey) && event.key === "z") { event.preventDefault(); clear(true); }
      }}
      onPointerDown={event => mark(event, true)} onPointerMove={event => mark(event, false)}>
      <div className="absolute inset-x-4 bottom-1/4 border-b border-hairline pb-1 text-ink-tertiary">× {empty && t.sign}</div>
      <svg ref={ink} viewBox="0 0 600 180" preserveAspectRatio="none" className="relative block min-h-36 w-full" aria-hidden>
        {drawing ? strokes.map((stroke, i) => <g key={i} fill="none" stroke="currentColor" strokeLinecap="round">
          {inkPaths(stroke).map(({ d, width }, j) => <path key={j} d={d} strokeWidth={width} />)}
        </g>) : <text x="300" y="124" textAnchor="middle" fontFamily="cursive" fontSize={Math.min(62, 850 / name.length)} fill="currentColor">{name}</text>}
      </svg>
    </div>
    <div className="flex items-center justify-between gap-3">
      <span role="status" className="text-xs text-ink-secondary">{signed && `${t.signed} · ${dateTime(signed)}`}</span>
      <Button type="button" disabled={empty || pending} onClick={submit}>{t.export}</Button>
    </div>
  </div>;
}
