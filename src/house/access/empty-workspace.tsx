import { GlyphButton } from "@/house/controls/glyph-button";
import { X } from "@/house/icons";
import { useState } from "react";
import { FileUpload } from "@/house/controls/file-upload";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { RadioGroup } from "@/stacks/ui/radio-group";
import { FolderOpen } from "@/house/icons";
import { NoticeTitle, Caption, StartLayout } from "./start-layout";
import { projectCsv, type ProjectTask } from "./recovery-model";
import { useAction, type Choice, type Action } from "./model";

export interface EmptyWorkspaceProps {
  title: string;
  description: string;
  facts: { label: string; value: string }[];
  templates: (Choice & { tasks: ProjectTask[] })[];
  sources: (Choice & { detail: string; load: () => Promise<ProjectTask[]> })[];
  sample: ProjectTask[];
  draft: (brief: string) => ProjectTask[];
  onAdd: (tasks: ProjectTask[]) => Action | Promise<Action>;
}
export function EmptyWorkspace({ title, description, facts, templates, sources, sample, draft, onAdd }: EmptyWorkspaceProps) {
  const { start: t, common } = words.work.access;
  const hint = words.work.access.recoveryHints;
  const [mode, choose] = useState("");
  const [template, pick] = useState(templates[0]?.id);
  const [text, set] = useState("");
  const [rows, preview] = useState<ProjectTask[]>([]);
  const [source, name] = useState("");
  const { busy, run } = useAction();
  const selected = templates.find((x) => x.id === template);
  const tasks =
    mode === "template"
      ? (selected?.tasks ?? [])
      : mode === "import"
        ? rows
        : !text.trim()
          ? []
          : mode === "brief"
            ? draft(text.trim())
            : [{ title: text.trim() }];
  function load(label: string, data: ProjectTask[]) {
    choose("import");
    name(label);
    preview(data);
  }
  return (
    <StartLayout
      wide
      side={
        <>
          <Caption title={title} detail={`${t.previewRows} · ${num(tasks.length)}`} />
          {!tasks.length ? (
            <div className="my-auto grid justify-items-start gap-4">
              <p>{t.none}</p>
              <Button variant="outline" disabled={busy} onClick={() => load(t.sample, sample)}>
                {t.sample}
              </Button>
            </div>
          ) : (
            <>
              <p>{mode === "import" ? source : mode === "template" ? selected?.label : t.preview}</p>
              <div className="max-h-80 overflow-y-auto">
                {tasks.map((task, i) => (
                  <div key={i} className="flex flex-wrap items-center gap-2 border-b border-hairline py-3">
                    <span className="mr-auto text-sm font-medium">○ {task.title}</span>
                    <span className="text-xs text-ink-secondary">
                      {task.owner} {task.due}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  loading={busy}
                  onClick={() =>
                    void run(async () => {
                      const undo = await onAdd(tasks);
                      toast.success(common.saved, { action: { label: common.undo, onClick: () => void run(undo) } });
                    })
                  }
                >
                  {t.add} · {num(tasks.length)}
                </Button>
                <GlyphButton
                  label={common.back}
                  variant="ghost"
                  disabled={busy}
                  onClick={() => {
                    choose("");
                    set("");
                  }}
                >
                  <X />
                </GlyphButton>
              </div>
            </>
          )}
          <div className="mt-auto grid grid-cols-2 gap-4 border-t border-hairline pt-4">
            {facts.map((x) => (
              <div key={x.label}>
                <p className="mb-1 text-xs text-ink-secondary">{x.label}</p>
                {x.value}
              </div>
            ))}
          </div>
        </>
      }
    >
      <NoticeTitle icon={<FolderOpen />} title={words.work.access.finish.empty(title)} detail={description} />
      <RadioGroup
        label={t.create}
        layout="cards"
        orientation="horizontal"
        className="max-sm:[&_[role=radiogroup]]:flex-col"
        disabled={busy}
        value={mode}
        onValueChange={(v) => {
          choose(v);
          set("");
        }}
        options={[
          { value: "blank", label: t.blank, description: hint.blank },
          { value: "template", label: t.template, description: hint.template, disabled: !templates.length },
          { value: "brief", label: t.brief, description: hint.brief },
        ]}
      />
      {mode === "template" && (
        <Select
          label={t.template}
          value={template}
          onValueChange={pick}
          options={templates.map((x) => ({ value: x.id, label: x.label }))}
        />
      )}
      {(mode === "brief" || mode === "blank") && (
        <Input label={mode === "brief" ? t.brief : t.first} value={text} onValueChange={set} />
      )}
      <p className="border-t border-hairline pt-4 text-heading font-medium">{t.import}</p>
      <div className="grid min-w-0 gap-3 lg:grid-cols-2">
        <div className="grid min-w-0 gap-2">
          <FileUpload
            hint={hint.csv}
            disabled={busy}
            multiple={false}
            accept=".csv"
            maxSize={5_000_000}
            onFilesAdded={(files) =>
              void run(async () => {
                const file = files[0];
                if (!file) return;
                const parsed = projectCsv(await file.text());
                if (!parsed.length) {
                  choose("");
                  toast.error(t.invalid);
                  return;
                }
                load(file.name, parsed);
              }, t.invalid)
            }
          />
          <Button variant="ghost" disabled={busy} onClick={() => load(t.sample, sample)}>
            {t.sample}
          </Button>
        </div>
        <div className="grid content-start gap-2">
          {sources.map((s) => (
            <button
              key={s.id}
              disabled={busy}
              className="flex items-center justify-between gap-2 rounded-xl border border-hairline p-3 text-left hover:bg-fill"
              onClick={() => void run(async () => load(s.label, await s.load()))}
            >
              <span>
                {s.label}
                <span className="block text-xs text-ink-secondary">{s.detail}</span>
              </span>
              →
            </button>
          ))}
        </div>
      </div>
    </StartLayout>
  );
}
