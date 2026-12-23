import { useEffect, useRef } from "react";
import { EraseBack } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { keypadEdit, separator, type KeyLayout } from "./field-values";
import "@/styles/field-parts.css";

export interface KeypadProps {
  layout?: KeyLayout;
  filled?: boolean;
  value: string;
  digits?: number;
  maxLength?: number;
  onChange: (value: string) => void;
}

export function Keypad({ layout = "decimal", filled, value, digits = 2, maxLength = 16, onChange }: KeypadProps) {
  const t = words.parts.fields.keypad;
  const keys = [..."123456789", layout === "decimal" ? separator : layout === "phone" ? "+" : "Delete", "0", "Backspace"];
  const held = useRef(false);
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function press(key: string) {
    const next = keypadEdit(value, key, layout, digits);
    if (next !== value && next.length <= maxLength) onChange(next);
  }
  return <div role="group" aria-label={t.label} className="field-part grid grid-cols-3 gap-2 text-heading tabular-nums"
    onKeyDown={e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const shift = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: 3, ArrowUp: -3 }[e.key];
      if (shift) {
        const buttons = Array.from(e.currentTarget.querySelectorAll("button"));
        buttons[(buttons.indexOf(e.target as HTMLButtonElement) + shift + keys.length) % keys.length].focus();
      } else if (/^[0-9+.,]$/.test(e.key) || ["Delete", "Backspace"].includes(e.key)) press(e.key);
      else return;
      e.preventDefault();
    }}>
    {keys.map(key => <button type="button" key={key}
      className={cn("field-key grid h-14 touch-manipulation select-none place-items-center rounded-full hover:bg-fill", filled && "border border-hairline bg-card")}
      aria-label={key === "Backspace" ? t.erase : key === "Delete" ? t.clear : undefined}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        held.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
        let remaining = value;
        function repeat() {
          held.current = true;
          if (key === "0") press("+");
          else if (remaining) {
            remaining = remaining.slice(0, -1);
            onChange(remaining);
            timer.current = window.setTimeout(repeat, 95);
          }
        }
        if (key === "Backspace" || (layout === "phone" && key === "0" && !value)) timer.current = window.setTimeout(repeat, 450);
      }}
      onLostPointerCapture={() => window.clearTimeout(timer.current)}
      onClick={e => { if (!held.current || !e.detail) press(key); held.current = false; }}>
      {key === "Backspace" ? <EraseBack aria-hidden className="size-5" /> : key === "Delete" ? <span className="text-body">{t.clear}</span> : key}
    </button>)}
  </div>;
}
