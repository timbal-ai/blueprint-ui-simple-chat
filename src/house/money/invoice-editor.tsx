import { useRef, useState } from "react";
import { Select } from "@/house/controls/select";
import { LOCALE, minorCurrency, num } from "@/house/format";
import { Plus, Trash } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";
import { Input } from "@/stacks/ui/input";
import { NumberInput } from "@/stacks/ui/number-input";
import { invoiceTotal, type InvoiceLine } from "./calculations";
import type { Account, Action, Item } from "./ledger";
import { MinorField } from "./minor-field";
import { Commit, Group, Row, Sheet } from "./parts";

export type { InvoiceLine };
export interface InvoiceEditorProps extends Account {
  clients: readonly Item[]; lines: readonly InvoiceLine[]; discountBps?: number;
  onSend: Action<{ client: string; lines: InvoiceLine[]; discountBps: number; total: number }>;
}

function PercentField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return <NumberInput label={label} locale={LOCALE} min={0} max={100} step={0.01} unit="%" size="sm"
    value={value / 100} onValueChange={n => onChange(Math.round(n * 100))} />;
}

export function InvoiceEditor({ clients, lines, discountBps = 0, currency, onSend, ...props }: InvoiceEditorProps) {
  const { common, invoice: t } = words.parts.commerce;
  const [client, setClient] = useState(clients[0]?.id ?? "");
  const [discount, setDiscount] = useState(discountBps);
  const [draft, setDraft] = useState(() => lines.map((line, id) => ({ id, line })));
  const counter = useRef(lines.length);
  const editor = useRef<HTMLDivElement>(null);
  const { format } = minorCurrency(currency);
  const recipient = clients.find(c => c.id === client);
  const items = draft.map(d => d.line);
  const invoice = invoiceTotal(items, discount);
  function add() {
    const id = counter.current++;
    setDraft([...draft, { id, line: { label: "", quantity: 1, price: 0, taxBps: items.at(-1)?.taxBps ?? 0 } }]);
    requestAnimationFrame(() => editor.current?.querySelector<HTMLInputElement>(`[data-line="${id}"] input`)?.focus());
  }
  return <Sheet {...props}>
    <div className="grid gap-5 @xl:grid-cols-2 max-sm:[&_button]:min-w-11! max-sm:[&_div:has(>button[tabindex='-1'])]:min-h-12">
      <div ref={editor} className="min-w-0 space-y-4">
        <Select label={t.client} options={clients.map(c => ({ value: c.id, label: c.label }))} value={client} onValueChange={setClient} />
        {draft.map(({ id, line }, i) => {
          const edit = (patch: Partial<InvoiceLine>) => setDraft(prev => prev.map(d => d.id === id ? { id, line: { ...d.line, ...patch } } : d));
          return <div data-line={id} key={id} className="space-y-2 border-t border-hairline pt-3"
            onKeyDown={e => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing && e.target instanceof HTMLInputElement) {
                e.preventDefault();
                const fields = Array.from(editor.current!.querySelectorAll<HTMLInputElement>("[data-line] input"));
                const next = fields[fields.indexOf(e.target) + 1];
                if (next) next.select(); else add();
              }
            }}>
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1"><Input aria-label={`${t.item} ${num(i + 1)}`} placeholder={t.item} value={line.label} onValueChange={label => edit({ label })} /></div>
              <IconButton variant="ghost" aria-label={`${common.remove} · ${line.label}`} onClick={() => setDraft(draft.filter(d => d.id !== id))}><Trash /></IconButton>
            </div>
            <MinorField label={common.rate} currency={currency} amount={line.price} onChange={price => edit({ price: price ?? 0 })} />
            <div className="grid gap-3 @sm:grid-cols-2">
              <NumberInput label={common.quantity} locale={LOCALE} size="sm" min={1} max={999999} value={line.quantity} onValueChange={quantity => edit({ quantity })} />
              <PercentField label={common.tax} value={line.taxBps} onChange={taxBps => edit({ taxBps })} />
            </div>
          </div>;
        })}
        <Button variant="outline" size="sm" leadingIcon={<Plus />} onClick={add}>{t.add}</Button>
        <div className="max-w-52"><PercentField label={t.discount} value={discount} onChange={setDiscount} /></div>
      </div>
      <div className="min-w-0 space-y-3 border-t border-hairline pt-4 @xl:border-t-0 @xl:border-l @xl:pt-0 @xl:pl-5">
        <Row label={t.preview}>{recipient?.label}</Row>
        {invoice && <>
          <Group>{invoice.rows.map((row, i) => <Row key={draft[i].id} label={row.label || t.item}
            detail={`${num(row.quantity)} × ${format(row.price)} · ${common.tax} ${num(row.taxBps / 100, 2)}%`}>{format(row.total)}</Row>)}</Group>
          <Group>
            <Row label={common.subtotal}>{format(invoice.subtotal)}</Row>
            <Row label={t.discount}>{format(-invoice.discount)}</Row>
            <Row label={common.tax}>{format(invoice.tax)}</Row>
            <div aria-live="polite"><Row label={common.total} large>{format(invoice.total)}</Row></div>
          </Group>
        </>}
        {!invoice && items.length > 0 && <p role="alert">{common.invalid}</p>}
        <Commit act={t.send} disabled={!recipient || !invoice?.total || items.some(l => !l.label.trim())}
          context={`${recipient?.label ?? ""} · ${format(invoice?.total ?? 0)}`}
          run={() => { if (invoice) return onSend({ client, lines: items, discountBps: discount, total: invoice.total }); }} />
      </div>
    </div>
  </Sheet>;
}
