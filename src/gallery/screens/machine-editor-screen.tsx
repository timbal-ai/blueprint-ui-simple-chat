import { useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { save as saveChange } from "@/house/confirm/save";
import { LOCALE, money, num } from "@/house/format";
import { FileText, Globe, Image, Pencil, Plus, Receipt } from "@/house/icons";
import { HeaderActions } from "@/house/menu/header-actions";
import { CardListDetail } from "@/house/record/card-list-detail";
import { FactRow, FactSelect, FactsGroup, FieldAdders, TitleField, ValueChip } from "@/house/record/record-fields";
import { RecordPage, RecordRows, RecordSection, RecordState } from "@/house/record/record-page";
import { StateMark } from "@/house/state/state-mark";
import { apiSend } from "@/lib/api/request";
import { invalidateApi, useApiQuery } from "@/lib/api/use-api-query";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Badge } from "@/stacks/ui/badge";
import { DropdownMenu } from "@/house/controls/dropdown-menu";
import { IconButton } from "@/stacks/ui/icon-button";
import { Input } from "@/stacks/ui/input";
import { NumberInput } from "@/stacks/ui/number-input";
import { Switch } from "@/stacks/ui/switch";
import { Textarea } from "@/stacks/ui/textarea";

import { CATEGORIES, DEPOTS, RATE_CARDS, type Attachment, type Machine } from "./record-data";
import { fleet, listHref } from "./record-list";

const options = (list: string[]) => list.map((value) => ({ value, label: value }));
/** The project's currency sign, for a field that takes an amount. */
const CURRENCY = money(0).replace(/[\d.,\s]/g, "");

/**
 * A machine of the fleet, edited: how it appears on the hire catalogue, its
 * attachments and what each costs, what it is. The technical form of a
 * record's page: the name as a field, raised cards for what is edited, folds
 * and dashed adders for what is optional, a side column of values chosen in place.
 *
 * @job Set a machine up for hire.
 * @see The attachments, each with its rate and its stock.
 * @act Save the changes.
 * @why The attachment rates and stock need their own working space; catalogue and depot choices stay in the side column.
 */
export default function MachineEditorScreen() {
  const { id = "ex-12" } = useParams();
  return <MachineEditor key={id} id={id} />;
}

function MachineEditor({ id }: { id: string }) {
  const navigate = useNavigate();
  const { search, state } = useLocation();
  const back = listHref(fleet.path, search, state);
  const machine = useApiQuery<Machine>(`/api/gallery/machines/${encodeURIComponent(id)}`);
  const [draft, setDraft] = useState<Machine | null>(null);
  const [saving, setSaving] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [editingSlug, setEditingSlug] = useState(false);
  const files = useRef<HTMLInputElement>(null);
  const current = draft ?? machine.data;

  const edit = (change: Partial<Machine>) => current && setDraft({ ...current, ...change });
  const editAttachment = (attachmentId: string, change: Partial<Attachment>) =>
    current && edit({ attachments: current.attachments.map((attachment) => (attachment.id === attachmentId ? { ...attachment, ...change } : attachment)) });

  const save = async () => {
    if (!draft?.name.trim() || !machine.data || saving) return;
    const before = machine.data;
    setSaving(true);
    try {
      const saved = await saveChange({
        send: () => apiSend<Machine>(`/api/gallery/machines/${encodeURIComponent(id)}`, "PUT", { ...draft, name: draft.name.trim() }),
        undo: () => apiSend(`/api/gallery/machines/${encodeURIComponent(id)}`, "PUT", before),
        done: "Machine saved",
        failed: "Not saved: your changes are kept",
        refresh: () => invalidateApi("/api/gallery/machines"),
      });
      if (saved) setDraft((current) => current === draft ? null : current);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageBody width="full">
      <ScreenHeader
        back={{ to: back, label: "Fleet" }}
        title={machine.data?.name}
        actions={
          current ? (
            draft ? (
              <HeaderActions
                acts={[
                  { id: "discard", label: "Discard", disabled: saving, onSelect: () => { setDraft(null); setPicked(null); setEditingSlug(false); } },
                  { id: "save", label: "Save", primary: true, loading: saving, disabled: !draft.name.trim(), onSelect: () => void save() },
                ]}
              />
            ) : (
              <HeaderActions acts={[{ id: "view", label: "View", onSelect: () => navigate(`/gallery/screens/fleet/${encodeURIComponent(current.id)}${search}`, { state }) }]} />
            )
          ) : null
        }
      />
      <RecordState query={machine} missing={{ title: "Not in the fleet", description: "This machine is not here, or was retired.", action: { label: "Back to the fleet", onClick: () => navigate(back) } }} aside sections={4}>
        {() => {
          const m = current!;
          const otherFleets = CATEGORIES.filter((fleet) => !m.fleets.includes(fleet));
          const attachment = m.attachments.find((item) => item.id === picked) ?? m.attachments[0];
          const byOption = [...new Set(m.attachments.map((item) => item.option))].map((option) => ({
            option,
            values: m.attachments.filter((item) => item.option === option).map((item) => item.size),
          }));
          const emptySpecs = m.specs.filter((spec) => spec.value === null);
          return (
            <RecordPage
              title={<TitleField label="Name" value={m.name} onChange={(name) => edit({ name })} />}
              aside={
                <>
                  <FactsGroup>
                    <StateMark tone={m.draft ? "neutral" : "success"} progress={m.draft ? "none" : "complete"}>
                      {m.draft ? "Draft" : "Ready for hire"}
                    </StateMark>
                    <FactRow quiet={!m.listed}>
                      <span className="flex items-center gap-1.5">
                        <Globe aria-hidden className="size-3.5 shrink-0 text-icon-muted" />
                        {m.listed ? "On the hire catalogue" : "Not on the hire catalogue"}
                      </span>
                    </FactRow>
                    <FactRow quiet={!m.rateCard}>
                      <span className="flex items-center gap-1.5">
                        <Receipt aria-hidden className="size-3.5 shrink-0 text-icon-muted" />
                        {m.rateCard ?? "No rate card"}
                      </span>
                    </FactRow>
                  </FactsGroup>
                  <FactsGroup>
                    <FactRow label="Category">
                      <FactSelect label="Category" value={m.category} options={options(CATEGORIES)} onChange={(category) => edit({ category })} />
                    </FactRow>
                    <FactRow label="Depot">
                      <FactSelect label="Depot" value={m.depot} options={options(DEPOTS)} onChange={(depot) => edit({ depot })} />
                    </FactRow>
                    <FactRow label="Brand">{m.brand}</FactRow>
                    <FactRow label="Rate card">
                      <FactSelect label="Rate card" value={m.rateCard} placeholder="None" options={options(RATE_CARDS)} onChange={(rateCard) => edit({ rateCard })} />
                    </FactRow>
                  </FactsGroup>
                  <FactsGroup
                    title="Fleets"
                    action={otherFleets.length ? (
                      <DropdownMenu
                        align="end"
                        triggerLabel="Add to a fleet"
                        triggerClassName="grid size-7 place-items-center rounded-full text-icon outline-none hover:bg-fill-hover focus-visible:shadow-(--shadow-focus) [&_svg]:size-4"
                        trigger={<Plus aria-hidden />}
                        groups={[{ items: otherFleets.map((fleet) => ({ id: fleet, label: fleet, onSelect: () => edit({ fleets: [...m.fleets, fleet] }) })) }]}
                      />
                    ) : null}
                  >
                    <div className="flex flex-wrap gap-1.5">
                      {m.fleets.map((fleet) => (
                        <Badge key={fleet} tone="neutral">
                          {fleet}
                        </Badge>
                      ))}
                    </div>
                  </FactsGroup>
                </>
              }
            >
              <div className="flex flex-col gap-5">
                <RecordSection surface="sunken">
                  <div className="flex flex-col items-center gap-3 py-4">
                    <div className="flex flex-wrap justify-center gap-3">
                      {m.photos.map((photo, index) => (
                        <span key={`${index}-${photo}`} role="img" aria-label={photo} className="grid size-14 place-items-center rounded-xl bg-card text-icon-muted shadow-(--shadow-raised) [&_svg]:size-5">
                          {photo.endsWith(".pdf") ? <FileText /> : <Image />}
                        </span>
                      ))}
                      <button
                        type="button"
                        aria-label="Add photos or papers"
                        onClick={() => files.current?.click()}
                        className="grid size-14 place-items-center rounded-xl border border-dashed border-dash text-icon outline-none hover:bg-fill-hover focus-visible:shadow-(--shadow-focus) [&_svg]:size-5"
                      >
                        <Plus />
                      </button>
                    </div>
                    <span className="text-xs text-ink-secondary">Photos, videos or papers</span>
                    <input
                      ref={files}
                      type="file"
                      multiple
                      hidden
                      onChange={(event) => edit({ photos: [...m.photos, ...[...(event.target.files ?? [])].map((file) => file.name)] })}
                    />
                  </div>
                </RecordSection>
                <Textarea label="Description" placeholder="What a hirer should know about it" value={m.description} onChange={(event) => edit({ description: event.target.value })} />
              </div>

              {attachment ? (
                <RecordSection title="Attachments" surface="none">
                  <CardListDetail
                    label="Attachments"
                    items={m.attachments.map((item) => ({ id: item.id, label: `${item.option} ${item.size}`, detail: item.tracked ? `${num(item.stock)} at ${m.depot}` : "Stock not tracked", end: money(item.dayRate) }))}
                    selected={attachment.id}
                    onSelect={setPicked}
                    head={
                      <>
                        {byOption.map((group) => (
                          <ValueChip key={group.option} label={group.option} values={group.values} />
                        ))}
                        <IconButton
                          variant="ghost"
                          size="sm"
                          aria-label="Add an attachment"
                          onClick={() => {
                            const added = { ...attachment, id: crypto.randomUUID(), size: `New ${num(m.attachments.length + 1)}`, stock: 0, serial: "", fleetNo: "" };
                            edit({ attachments: [...m.attachments, added] });
                            setPicked(added.id);
                          }}
                        >
                          <Plus />
                        </IconButton>
                      </>
                    }
                  >
                    <AttachmentDetail key={attachment.id} attachment={attachment} depot={m.depot} onChange={(change) => editAttachment(attachment.id, change)} />
                  </CardListDetail>
                </RecordSection>
              ) : null}

              <RecordSection
                title="Specifications"
                flush
                fold={{ chips: m.specs.map((spec) => spec.label), defaultOpen: emptySpecs.length > 0 }}
                foot={<FieldAdders items={[{ id: "noise", label: "Noise level" }, { id: "field", label: "Field" }].filter((item) => !m.specs.some((spec) => spec.id === item.id))} onAdd={(specId) => edit({ specs: [...m.specs, { id: specId, label: specId === "noise" ? "Noise level" : "New field", value: "" }] })} />}
              >
                <RecordRows
                  columns
                  rows={m.specs.map((spec) => ({
                    id: spec.id,
                    label: spec.label,
                    value:
                      spec.value === null ? (
                        <FieldAdders items={[{ id: spec.id, label: "Add", name: spec.label }]} onAdd={() => edit({ specs: m.specs.map((item) => (item.id === spec.id ? { ...item, value: "" } : item)) })} />
                      ) : (
                        <Input size="sm" aria-label={spec.label} value={spec.value} onChange={(event) => edit({ specs: m.specs.map((item) => (item.id === spec.id ? { ...item, value: event.target.value } : item)) })} />
                      ),
                  }))}
                />
              </RecordSection>

              <RecordSection
                title="Catalogue listing"
                surface="sunken"
                action={
                  <IconButton variant="ghost" size="sm" aria-label="Edit the listing's address" onClick={() => setEditingSlug(!editingSlug)}>
                    <Pencil />
                  </IconButton>
                }
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="truncate text-heading text-ink">{m.name}</span>
                  <span className="text-body text-ink">
                    Plant hire · {m.depot} depot · from {money(m.dayRate)} a day
                  </span>
                  {editingSlug ? (
                    <Input size="sm" label="Address" prefix="hire.example/fleet/" value={m.slug} onChange={(event) => edit({ slug: event.target.value })} />
                  ) : (
                    <span className="truncate text-xs text-ink-secondary">hire.example/fleet/{m.slug}</span>
                  )}
                </div>
              </RecordSection>
            </RecordPage>
          );
        }}
      </RecordState>
    </PageBody>
  );
}

/** One attachment, edited inside the card: its rate, its stock, its transport; each part folds away with its switch. */
function AttachmentDetail({ attachment: a, depot, onChange }: { attachment: Attachment; depot: string; onChange: (change: Partial<Attachment>) => void }) {
  const adders = [
    a.weekRate === null ? { id: "week", label: "Weekly rate" } : null,
    a.deposit === null ? { id: "deposit", label: "Deposit" } : null,
  ].filter((item): item is { id: string; label: string } => item !== null);
  return (
    <div className="flex min-w-0 flex-col divide-y divide-hairline *:py-4 *:first:pt-0 *:last:pb-0">
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-body font-medium text-ink">
          {a.option} {a.size}
        </span>
        <span className="text-xs text-ink-secondary">For every depot</span>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <h4 className="text-body font-medium text-ink">Rate</h4>
        <div className="flex flex-wrap gap-3">
          <NumberInput size="sm" aria-label="Day rate" prefix={CURRENCY} unit="a day" locale={LOCALE} min={0} step={0.01} value={a.dayRate} onValueChange={(dayRate) => onChange({ dayRate })} className="max-w-44" />
          {a.weekRate !== null ? <NumberInput size="sm" aria-label="Weekly rate" prefix={CURRENCY} unit="a week" locale={LOCALE} min={0} step={0.01} value={a.weekRate} onValueChange={(weekRate) => onChange({ weekRate })} className="max-w-44" /> : null}
          {a.deposit !== null ? <NumberInput size="sm" aria-label="Deposit" prefix={CURRENCY} unit="deposit" locale={LOCALE} min={0} step={0.01} value={a.deposit} onValueChange={(deposit) => onChange({ deposit })} className="max-w-44" /> : null}
        </div>
        <FieldAdders items={adders} onAdd={(adder) => onChange(adder === "week" ? { weekRate: a.dayRate * 4 } : { deposit: 0 })} />
        <div>
          <ValueChip label="Charge VAT" control={<Switch size="sm" aria-label="Charge VAT" checked={a.vat} onCheckedChange={(vat) => onChange({ vat })} />} />
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-body font-medium text-ink">Stock at {depot}</h4>
          <Switch size="sm" aria-label={`Count the stock at ${depot}`} checked={a.tracked} onCheckedChange={(tracked) => onChange({ tracked })} />
        </div>
        {a.tracked ? (
          <>
            <NumberInput size="sm" aria-label="In stock" unit="in stock" locale={LOCALE} min={0} value={a.stock} onValueChange={(stock) => onChange({ stock })} className="max-w-36" />
            <div className="flex min-w-0 flex-wrap gap-2">
              <ValueChip label="Serial" value={a.serial || "—"} />
              <ValueChip label="Fleet no." value={a.fleetNo || "—"} />
              <ValueChip label="Hire when out of stock" control={<Switch size="sm" aria-label="Hire when out of stock" checked={a.hireWhenOut} onCheckedChange={(hireWhenOut) => onChange({ hireWhenOut })} />} />
            </div>
          </>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-body font-medium text-ink">Transport</h4>
          <Switch size="sm" aria-label="It travels on a truck" checked={a.shipped} onCheckedChange={(shipped) => onChange({ shipped })} />
        </div>
        {a.shipped ? <NumberInput size="sm" label="Weight" unit="kg" locale={LOCALE} min={0} step={0.1} value={a.weightKg} onValueChange={(weightKg) => onChange({ weightKg })} className="max-w-36" /> : null}
      </div>
    </div>
  );
}
