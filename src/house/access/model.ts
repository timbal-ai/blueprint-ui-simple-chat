import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";

export type Action = () => void | Promise<void>;
export interface Choice { id: string; label: string }

export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(action: Action, message = words.confirm.failed, propagate = false) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (cause) {
      setError(message);
      toast.error(message);
      if (propagate) throw cause;
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run, confirm: (action: Action) => run(action, undefined, true) };
}

export const validEmail = (email: string) => /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(email);
export function recipients(text: string) {
  const emails = [...new Set(text.split(/[,\n]/).map((value) => value.trim().toLowerCase()).filter(Boolean))];
  return emails.every(validEmail) ? emails : null;
}

export const passwordChecks = (value: string) => [Array.from(value).length >= 12, /\p{L}/u.test(value), /\p{N}/u.test(value)];
export const validCode = (code: string) => /^\d{6}$/.test(code);

export interface Member extends Choice { hours: number; capacity: number; certificates: readonly string[] }
export interface Task extends Choice { hours: number; certificate: string }
export function trade(from: Member, to?: Member, task?: Task) {
  if (!task || !to || to.id === from.id || !(task.hours > 0 && task.hours <= from.hours)) return;
  const qualified = to.certificates.includes(task.certificate);
  const after = to.hours + task.hours;
  return { qualified, from: from.hours - task.hours, to: after, allowed: qualified && after <= to.capacity };
}

export function ballot(ideas: readonly Choice[], votes: readonly string[]) {
  const active = votes.filter((id) => ideas.some((idea) => idea.id === id));
  const count = (id: string) => active.filter((vote) => vote === id).length;
  const left = 3 - active.length;
  return { active, count, left, ready: left === 0 && active.every((id) => count(id) <= 2) };
}

export interface Note extends Choice { critical?: boolean; detail?: string }
export interface Readback { read: boolean; owner?: string; acknowledged?: boolean }
export function outstanding(notes: readonly Note[], owners: readonly Choice[], answers: ReadonlyMap<string, Readback>) {
  return notes.filter((note) => {
    const answer = answers.get(note.id);
    return !answer?.read || (note.critical && !(answer.acknowledged && owners.some(({ id }) => id === answer.owner)));
  }).length;
}
