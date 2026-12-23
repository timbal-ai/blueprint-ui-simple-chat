import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { words } from "@/house/locale";
import { Avatar } from "@/stacks/ui/avatar";
import { Textarea } from "@/stacks/ui/textarea";
import { RadioGroup } from "@/stacks/ui/radio-group";
import { Select } from "@/house/controls/select";
import { Lock } from "@/house/icons";
import { NoticeTitle, People, StartLayout } from "./start-layout";
import { useAction } from "./model";

export interface AccessDeniedProps {
  resource: string;
  reason: string;
  owner: string;
  reviewers?: { name: string; detail: string }[];
  permissions?: string[];
  shared?: string[];
  facts?: { label: string; value: string }[];
  onRequest: (note: string, reviewer: string, permission: string) => void | Promise<void>;
}

export function AccessDenied({ resource, reason, owner, onRequest, reviewers, permissions, shared, facts }: AccessDeniedProps) {
  const say = words.work.access.denied;
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const { busy, confirm } = useAction();
  const t = words.work.access.start;
  const people = reviewers?.length ? reviewers : [{ name: owner, detail: say.owner }];
  const [selected, choose] = useState(owner);
  const [permission, change] = useState(permissions?.[0] ?? "");
  const person = people.find((x) => x.name === selected) ?? people[0];
  return (
    <StartLayout
      side={
        <>
          <RadioGroup
            layout="cards"
            label={t.reviewers}
            disabled={busy || sent}
            value={person.name}
            onValueChange={choose}
            options={people.map((x) => ({
              value: x.name,
              label: (
                <span className="flex items-center gap-2">
                  <Avatar name={x.name} size="sm" />
                  <span className="text-sm font-medium text-ink">{x.name}</span>
                </span>
              ),
              description: x.detail,
            }))}
          />
          {shared && (
            <div className="grid gap-3 border-t border-hairline pt-4">
              {t.details}
              <People names={shared} />
            </div>
          )}
          {facts?.map((f) => (
            <div key={f.label}>
              <p className="mb-1 text-xs text-ink-secondary">{f.label}</p>
              {f.value}
            </div>
          ))}
        </>
      }
    >
      <NoticeTitle
        icon={<Lock />}
        title={sent ? say.sent : words.work.access.finish.locked(resource)}
        detail={sent ? resource : reason}
      />
      <div className="border-t border-hairline" />
      {sent ? (
        <p role="status">
          {person.name} · {permission}
        </p>
      ) : (
        <>
          {!!permissions?.length && (
            <Select
              label={t.access}
              options={permissions.map((value) => ({ value, label: value }))}
              value={permission}
              onValueChange={change}
            />
          )}
          <Textarea label={`${say.note} · ${person.name}`} value={note} maxLength={280} onValueChange={setNote} disabled={busy} />
          <div className="flex flex-wrap items-center gap-3">
            <ConfirmButton
              act={say.send}
              title={`${say.send}?`}
              description={`${resource} · ${person.name} · ${permission}`}
              disabled={busy || (!permissions && !note.trim())}
              onConfirm={() =>
                confirm(async () => {
                  await onRequest(note.trim(), person.name, permission);
                  setSent(true);
                })
              }
            >
              <p className="text-body wrap-anywhere">{note}</p>
            </ConfirmButton>
            <span className="text-xs text-ink-secondary">
              {person.name} · {person.detail}
            </span>
          </div>
        </>
      )}
    </StartLayout>
  );
}
