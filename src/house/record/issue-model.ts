import type { Priority } from "@/house/list/grouped-list";
import type { DiscussionComment } from "./discussion";
import { toggleReaction } from "./discussion-model";

export interface IssueState {
  id: string;
  label: string;
  stage: "waiting" | "active" | "review" | "done" | "parked" | "cancelled";
}
export interface Issue {
  id: string;
  title: string;
  team: string;
  author: string;
  opened: string;
  description: string;
  state: string;
  priority: Priority;
  owner: string | null;
  labels: readonly string[];
  due: string | null;
  points: number;
  comments: readonly DiscussionComment[];
  resolvedBy?: string;
  change?: { name: string; status: string; href?: string };
}
export type IssueEdit =
  | { type: "fields"; values: Partial<Pick<Issue, "state" | "priority" | "owner" | "labels" | "due" | "points" | "resolvedBy">> }
  | { type: "reply"; comment: DiscussionComment; index?: number }
  | { type: "withdraw"; id: string }
  | { type: "react"; id: string; emoji: string };

export function applyIssueEdit(issue: Issue, edit: IssueEdit): Issue {
  switch (edit.type) {
    case "fields": return { ...issue, ...edit.values };
    case "reply": {
      if (issue.comments.some(c => c.id === edit.comment.id)) return issue;
      const comments = [...issue.comments];
      comments.splice(edit.index ?? comments.length, 0, edit.comment);
      return { ...issue, comments };
    }
    case "withdraw": return { ...issue, comments: issue.comments.filter(c => c.id !== edit.id) };
    case "react": return { ...issue, comments: issue.comments.map(c => c.id === edit.id
      ? { ...c, reactions: toggleReaction(c.reactions ?? [], edit.emoji) } : c) };
  }
}

export function cycleProgress(issues: readonly Issue[], states: readonly IssueState[]) {
  const order = ["done", "review", "active", "waiting", "parked"];
  const parts = states.filter(s => s.stage !== "cancelled").map(s => ({
    ...s, points: issues.reduce((n, issue) => n + (issue.state === s.id ? issue.points : 0), 0),
  })).sort((a, b) => order.indexOf(a.stage) - order.indexOf(b.stage));
  const total = parts.reduce((n, p) => n + p.points, 0);
  const done = parts.reduce((n, p) => n + (p.stage === "done" ? p.points : 0), 0);
  return { parts: parts.filter(p => p.points > 0), done, total, fraction: total ? done / total : 0 };
}

export function issueGroups(issues: readonly Issue[], states: readonly IssueState[], scope: string, team: string, viewer: string, filter: readonly string[]) {
  const scoped = issues.filter(i => scope === "team" ? i.team === team : scope === "mine" ? i.owner === viewer : true);
  const groups = states.map(state => ({ ...state, issues: scoped.filter(i => i.state === state.id) }));
  const visible = groups.filter(g => !filter.length || filter.includes(g.id));
  return { groups, visible, rows: visible.flatMap(g => g.issues) };
}
