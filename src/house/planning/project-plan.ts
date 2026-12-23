import { addDays, daysBetween } from "@/house/format";
import type { ProjectStep } from "./project-timeline";

export const finish = (s: ProjectStep) => s.end ?? s.start;
export const durationOf = (s: ProjectStep) => daysBetween(s.start, finish(s)) + 1;

/** Resolve each task after its predecessors. Reject cycles and changes that would move finished work. */
export function reschedule(steps: readonly ProjectStep[], id: string, delta: number, translate = false) {
  const task = steps.find((s) => s.id === id);
  if (!task || task.progress === 100 || !task.end || (!translate && durationOf(task) + delta < 1)) return null;
  const done = new Map<string, ProjectStep>();
  const pending = new Set(steps);
  while (pending.size) {
    const ready = Array.from(pending).filter((s) => s.after?.every((k) => done.has(k)) ?? true);
    if (!ready.length) return null;
    for (const s of ready) {
      const offset = Math.max(
        s === task && translate ? delta : 0,
        ...(s.after ?? []).map((k) => daysBetween(s.start, finish(done.get(k)!)) + 1),
      );
      if (offset && s.progress === 100) return null;
      done.set(s.id, {
        ...s,
        start: addDays(s.start, offset),
        end: s.end ? addDays(s.end, offset + (s === task && !translate ? delta : 0)) : undefined,
      });
      pending.delete(s);
    }
  }
  return steps.map((s) => done.get(s.id)!);
}
export function projectFacts(steps: readonly ProjectStep[], today: string) {
  const launch = steps.map(finish).sort().at(-1) ?? today;
  const slack = new Map<string, number>();
  function margin(s: ProjectStep): number {
    if (slack.has(s.id)) return slack.get(s.id)!;
    slack.set(s.id, 0);
    const following = steps.filter((next) => next.after?.includes(s.id));
    const days = Math.min(
      daysBetween(finish(s), launch),
      ...following.map((next) => daysBetween(finish(s), next.start) - 1 + margin(next)),
    );
    slack.set(s.id, days);
    return days;
  }
  return steps.map((s) => {
    const elapsed = Math.max(0, daysBetween(s.start, today));
    const expected = Math.min(100, Math.round((100 * elapsed) / durationOf(s)));
    const progress = s.progress ?? 0;
    const late = progress < expected;
    const delay = late && progress ? Math.ceil((elapsed * 100) / progress) - durationOf(s) : 0;
    return { step: s, slack: margin(s), expected, progress, late, delay };
  });
}
