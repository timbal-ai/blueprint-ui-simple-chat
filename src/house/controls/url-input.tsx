import { useState } from "react";
import { Check, ExternalLink, TriangleAlert } from "@/house/icons";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { FieldMenu } from "./field-menu";
import { webAddress } from "./field-values";
import "@/styles/field-parts.css";

export interface UrlInputProps {
  label: string;
  value: string;
  onChange: (raw: string, href: string | null) => void;
}

export function UrlInput({ label, value, onChange }: UrlInputProps) {
  const t = words.parts.fields.url;
  const [visited, setVisited] = useState(false);
  const [protocol, setProtocol] = useState("https://");
  const prefix = value.match(/^https?:\/\//i)?.[0].toLowerCase() ?? protocol;
  const body = value.replace(/^https?:\/\//i, "");
  const url = webAddress(value);
  const href = safeHref(url?.href);
  const invalid = visited && !!body && !href;
  function edit(text: string, scheme = prefix) {
    const raw = !text || /^[a-z][\w+.-]*:/i.test(text) ? text : scheme + text;
    setProtocol(scheme);
    onChange(raw, safeHref(webAddress(raw)?.href));
  }
  return <div className="field-parts space-y-2 text-body">
    <div className="field-part form-field flex items-center gap-2 pr-3" aria-invalid={invalid}>
      <FieldMenu width={140} triggerLabel={t.scheme} trigger={prefix} triggerClassName="px-3 h-9 text-ink-secondary border-r border-hairline"
        groups={[{ items: ["https://", "http://"].map(id => ({ id, label: id, onSelect: () => edit(body, id) })) }]} />
      <input className="min-w-0 flex-1" aria-label={label} autoCapitalize="none" autoCorrect="off" spellCheck={false} inputMode="url"
        value={body} onChange={e => edit(e.target.value.trim())} onBlur={() => setVisited(true)} aria-invalid={invalid} />
      {invalid ? <TriangleAlert className="size-4 text-destructive" aria-hidden /> : href && <Check className="size-4" aria-hidden />}
    </div>
    {invalid && <p role="alert" className="text-destructive">{t.invalid}</p>}
    {url && href && <div className="flex items-center gap-2 text-xs text-ink-secondary">
      {url.protocol === "http:" && <span className="shrink-0 text-destructive">{t.insecure}</span>}
      <a className="flex min-w-0 items-center gap-1 hover:underline" href={safeHref(url.href) ?? undefined} target="_blank" rel="noopener noreferrer">
        <span className="truncate"><span className="font-medium text-ink">{url.host}</span>{url.pathname}</span>
        <ExternalLink className="size-3 shrink-0" aria-hidden />
      </a>
    </div>}
  </div>;
}
