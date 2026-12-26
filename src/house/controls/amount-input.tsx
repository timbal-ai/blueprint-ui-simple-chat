import { config } from "@/app/config";
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";

import { FieldCheck, FieldChevron, Info, Wallet } from "@/house/icons";
import { words } from "@/house/locale";
import { editedFrom } from "@/lib/typed-decimal";
import { cn } from "@/lib/utils";
import { amountCaret, currencies, displayAmount, editAmount, useAmountFit, type AmountCurrency } from "./amount-model";
import { useListbox } from "./listbox";
import { useAnchor } from "./use-anchor";
import "@/styles/amount-input.css";

export type { AmountCurrency };

export interface AmountInputProps {
  layout?: "field" | "centered";
  label?: string;
  value?: number | null;
  onValueChange?: (value: number | null) => void;
  currencies?: readonly AmountCurrency[];
  currency?: string;
  onCurrencyChange?: (code: string) => void;
  max?: number;
  maxLabel?: string;
  helper?: string;
  overMessage?: (excess: string) => string;
  error?: string;
  placeholder?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  className?: string;
}

function CurrencyMark({ unit }: { unit: AmountCurrency }) {
  const flag = currencies.includes(unit);
  return (
    <span aria-hidden className="amount-mark" data-country={flag ? unit.code : undefined}>
      {!flag && unit.code.slice(0, 2)}
    </span>
  );
}

function CurrencyChoice({ available, unit, onPick, disabled, field }: {
  available: readonly AmountCurrency[];
  unit: AmountCurrency;
  onPick: (unit: AmountCurrency) => void;
  disabled?: boolean;
  field: boolean;
}) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const open = expanded && !disabled;
  const label = words.inputs.currency;
  const anchor = useAnchor(open, () => setExpanded(false), "right", 248);
  const list = useListbox(id, available.map(({ code, name }) => ({ label: `${code} ${name}` })), open);
  // The standalone picker is centred under its pill, but cannot leave
  // the viewport when the host is off-centre (e.g. beside a dock).
  useLayoutEffect(() => {
    const trigger = anchor.trigger.current;
    const popup = anchor.popup.current;
    if (field || !open || !trigger || !popup) return;
    const rect = trigger.getBoundingClientRect();
    const midpoint = (rect.left + rect.right) / 2;
    const width = popup.offsetWidth;
    const viewport = window.visualViewport;
    const left = viewport?.offsetLeft ?? 0;
    const right = left + (viewport?.width ?? window.innerWidth);
    popup.style.left = `${Math.max(left + 8, Math.min(right - width - 8, midpoint - width / 2))}px`;
  }, [anchor.style, anchor.popup, anchor.trigger, field, open]);
  const show = () => {
    list.setIndex(available.indexOf(unit));
    setExpanded(true);
  };
  function choose(next: AmountCurrency) {
    setExpanded(false);
    anchor.trigger.current?.focus({ preventScroll: true });
    if (next !== unit) onPick(next);
  }
  function keyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const { key } = event;
    if (key === "Tab") {
      setExpanded(false);
      return;
    }
    if (key === "Escape" && open) {
      event.stopPropagation();
      setExpanded(false);
    } else if (key === "Enter" || key === " ") {
      if (!open) show();
      else if (available[list.index]) choose(available[list.index]);
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
      if (open) list.move(key);
      else show();
    } else if (open && key.length === 1 && !event.altKey && !event.metaKey && !event.ctrlKey) list.move(key);
    else return;
    event.preventDefault();
  }
  const face = <><CurrencyMark unit={unit} />{unit.code}</>;
  if (available.length === 1) {
    return <span role="img" aria-label={`${label}: ${unit.name}`} className="amount-currency">{face}</span>;
  }
  return (
    <>
      <button ref={anchor.trigger} type="button" role="combobox" aria-label={`${label}: ${unit.code}, ${unit.name}`}
        aria-expanded={open} aria-controls={open ? id : undefined} aria-activedescendant={list.active}
        disabled={disabled} className="amount-currency" onKeyDown={keyDown} onClick={() => open ? setExpanded(false) : show()}>
        {face}<FieldChevron aria-hidden className={cn("size-4", open && "rotate-180")} />
      </button>
      {anchor.mounted && createPortal(
        <div ref={anchor.popup} style={anchor.style} inert={!open} data-side={anchor.side} data-state={anchor.state}
          onMouseDown={(event) => event.preventDefault()} className="menu-pop amount-list z-50">
          <div role="listbox" id={id} aria-label={label} className="menu-list">
            {available.map((item, index) => (
              <div key={item.code} role="option" id={`${id}-${index}`} aria-selected={unit === item}
                data-active={list.index === index || undefined} onPointerMove={() => list.setIndex(index)} onClick={() => choose(item)}>
                <CurrencyMark unit={item} />
                <span className="w-9 text-sm leading-5 font-medium">{item.code}</span>
                <span className="min-w-0 flex-1 truncate text-ink-secondary">{item.name}</span>
                <span className="w-4">{unit === item && <FieldCheck aria-hidden className="size-4" strokeWidth={1.5} />}</span>
              </div>
            ))}
          </div>
        </div>, anchor.host ?? document.body,
      )}
    </>
  );
}

/** The displayed draft may end in a decimal point even though the numeric
 * amount has not changed. Blur restores the currency's normal precision. */
export function AmountInput({
  layout, label = words.inputs.amount, value, onValueChange, currencies: supplied, currency, onCurrencyChange,
  max, maxLabel = words.inputs.maximum, helper, error, overMessage = words.inputs.over, placeholder, autoFocus, disabled, className,
}: AmountInputProps) {
  const id = useId();
  const field = layout === "field";
  const available = supplied?.length ? supplied : currencies;
  // The product's own currency, where the list has it.
  const [code, setCode] = useState((available.find((item) => item.code === config.currency) ?? available[0]).code);
  const unit = available.find((item) => item.code === (currency ?? code)) ?? available[0];
  const digits = unit.code === "JPY" ? 0 : 2;
  const [local, setLocal] = useState<number | null>(null);
  const amount = value === undefined ? local : value;
  const [draft, setDraft] = useState<ReturnType<typeof editAmount>>();
  const [notice, setNotice] = useState("");
  const text = draft && draft.value === amount ? draft.text : displayAmount(amount, digits);
  const hint = placeholder ?? displayAmount(0, digits);
  const { box, ruler } = useAmountFit(unit.symbol + (text || hint), field);
  const caret = useRef<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const say = words.inputs;
  const format = (n: number) => unit.symbol + displayAmount(n, digits);
  const message = error || (max !== undefined && amount !== null && amount > max ? overMessage(format(amount - max)) : "");
  const describedBy = [message && `${id}-error`, helper && `${id}-hint`, `${id}-currency`].filter(Boolean).join(" ");

  useLayoutEffect(() => {
    const pos = caret.current;
    if (pos !== null) input.current?.setSelectionRange(pos, pos);
    caret.current = null;
  }, [draft]);

  function change(next: number | null) {
    if (value === undefined) setLocal(next);
    if (amount !== next) onValueChange?.(next);
  }

  return (
    <div className={cn("amount-control text-body text-ink", className)} data-field={field || undefined}
      data-invalid={!!message || undefined} data-disabled={disabled || undefined}>
      <div className="amount-main">
        <div className="amount-value-box min-w-0" ref={box}>
          <label htmlFor={id} className="block cursor-text font-medium text-ink-secondary">{label}</label>
          <div className="amount-line-edit" onClick={() => input.current?.focus()}>
            <span className="amount-ruler" ref={ruler} aria-hidden><span>{unit.symbol}</span>{text || hint}{!field && <span>{unit.symbol}</span>}</span>
            <span aria-hidden className="amount-symbol">{unit.symbol}</span>
            <span className="relative min-w-0">
              <span aria-hidden className="invisible block whitespace-pre">{text || hint}</span>
              <input id={id} ref={input} type="text" inputMode="decimal" autoComplete="off" placeholder={hint}
                autoFocus={autoFocus} disabled={disabled} value={text} aria-describedby={describedBy} aria-invalid={!!message}
                onBlur={() => setDraft(undefined)}
                onChange={(event) => {
                  const element = event.currentTarget;
                  const before = editedFrom(event.nativeEvent, text);
                  const next = editAmount(element.value, digits, before);
                  caret.current = amountCaret(element.value, element.selectionStart ?? element.value.length, next.text, before);
                  setNotice("");
                  setDraft(next);
                  change(next.value);
                }} />
            </span>
            {/* As wide as the symbol, so that the figures are what is centred under the label. */}
            {!field && <span aria-hidden className="amount-symbol invisible">{unit.symbol}</span>}
          </div>
        </div>
        <CurrencyChoice field={field} available={available} disabled={disabled} unit={unit} onPick={(next) => {
          setCode(next.code);
          setNotice(say.currencySet(next.name));
          onCurrencyChange?.(next.code);
        }} />
      </div>
      {message && (
        <p id={`${id}-error`} className="amount-error flex items-center gap-1.5 pt-2 font-medium">
          <Info aria-hidden className="size-4 shrink-0 rotate-180" strokeWidth={1.125} />{message}
        </p>
      )}
      {(helper || max !== undefined) && (
        <div className="amount-footer mt-2 flex items-center gap-2">
          {helper && <p id={`${id}-hint`} className="min-w-0 flex-1 text-ink-secondary">{helper}</p>}
          {max !== undefined && (
            <button type="button" className="amount-max ml-auto inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 font-medium"
              aria-label={say.use(maxLabel, format(max))} disabled={disabled} onClick={() => {
                setDraft(undefined);
                change(max);
                setNotice(say.maximumSet(format(max)));
              }}>
              <Wallet aria-hidden className="size-4" strokeWidth={1.125} />{maxLabel}
            </button>
          )}
        </div>
      )}
      <span className="sr-only" id={`${id}-currency`}>{unit.name}</span>
      <span className="sr-only" role="status">{message || notice}</span>
    </div>
  );
}
