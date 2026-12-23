import { expect, test } from "bun:test";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { GroupedList } from "../src/house/list/grouped-list";
import { AccessRequests } from "../src/house/list/access-requests";
import { AuditLog } from "../src/house/list/audit-log";
import { MembersTable } from "../src/house/list/members-table";
import { OrgDirectory } from "../src/house/list/org-directory";
import { useTableAddress } from "../src/house/list/use-table-address";
import { NotificationsInbox } from "../src/house/assistant/notifications-inbox";
import { SupportInbox } from "../src/house/assistant/support-inbox";
import { ApprovalsInbox } from "../src/house/record/approvals-inbox";
import { IssueSplit } from "../src/house/record/issue-split";
import { ProjectHub } from "../src/house/record/project-hub";
import { RecordSideSheet } from "../src/house/record/record-side-sheet";

const noop = () => {};
const at = "2026-01-01";
const rows = ["a", "b"].map(id => ({ id, title: id, name: id, email: `${id}@example.org`, role: "r", at }));
const rowHref = ({ id }: { id: string }) => `/list/${id}`;
const render = (child: ReactNode) => renderToStaticMarkup(<MemoryRouter>{child}</MemoryRouter>);
const buttons = (html: string) => html.match(/<button\b/g)?.length ?? 0;

function check(block: (props: { page?: boolean; rowHref?: typeof rowHref }) => ReactNode, title = true) {
  const sample = render(block({}));
  expect(sample).not.toContain('href="/list/');
  const html = render(block({ page: true, rowHref }));
  for (const row of rows) expect(html).toMatch(new RegExp(`<a\\b[^>]*href="${rowHref(row)}"`));
  expect(html).not.toMatch(/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*?<button\b/);
  if (title) {
    expect(sample).toMatch(/<h[23]\b/);
    // TablePanel keeps a screen-reader-only name for the table itself.
    expect(html).not.toMatch(/<h[23]\b[^>]*>(?!<span class="sr-only">)/);
  }
  return { sample, html };
}

test("group links leave the fold button separate", () => {
  const { html } = check(props => <GroupedList groups={[{ id: "g", label: "g", rows }]} onSelect={noop} {...props} />, false);
  expect(html).toContain('aria-expanded="true"');
});

test("access and audit links retain decisions and raw data controls", () => {
  const requests = rows.map(r => ({ ...r, scope: "s", reason: "x", seat: false }));
  const access = check(props => <AccessRequests requests={requests} used={1} seats={5} expiresIn={7} onDecide={noop} {...props} />);
  expect(buttons(access.html)).toBe(buttons(access.sample));
  const events = rows.map(r => ({ ...r, actor: r.name, action: r.title, area: "x", source: "s", data: {} }));
  const audit = check(props => <AuditLog events={events} subtitle="s" retentionDays={7} {...props} />);
  expect(audit.html).toContain('aria-expanded="false"');
});

test("notice links leave one read control per row", () => {
  const notices = rows.map(r => ({ ...r, kind: "x", text: r.title, read: false }));
  const { html, sample } = check(props => <NotificationsInbox notices={notices} kinds={[]} muted={[]} onMute={noop} onRead={noop} {...props} />);
  expect(buttons(html)).toBe(buttons(sample));
});

test("members keep inline controls but leave invitation to the header", () => {
  const { html, sample } = check(props => <MembersTable members={rows} roles={["r"]} seats={4} onInvite={noop} onRole={noop} onRemove={noop} onResend={noop} {...props} />);
  expect(buttons(html)).toBe(buttons(sample) - 1);
});

test("a member address restores both role and search; an audit view restores its limit", () => {
  function Members() {
    const address = useTableAddress();
    return <MembersTable address={address} page rowHref={rowHref} members={[...rows, { ...rows[0], id: "c", role: "s" }]}
      roles={["r", "s"]} seats={4} onNew={noop} onRole={noop} onRemove={noop} onResend={noop} />;
  }
  const html = renderToStaticMarkup(<MemoryRouter initialEntries={["/list?view=r&q=a%40"]}><Members /></MemoryRouter>);
  expect(html).toContain('href="/list/a"');
  expect(html).not.toMatch(/href="\/list\/[bc]"/);
  const events = rows.map(r => ({ ...r, actor: r.name, action: r.title, area: "x", source: "s", data: {} }));
  const audit = render(<AuditLog events={events} rowHref={rowHref} filters={{ area: "x", limit: 1 }} subtitle="s" retentionDays={7} />);
  expect(audit).toContain('href="/list/a"');
  expect(audit).not.toContain('href="/list/b"');
});

test("requests open directly without a sheet", () => {
  const items = rows.map(r => ({ ...r, customer: "c", company: "x", account: "a", state: "s", due: at, opened: at, channel: "m", history: [] }));
  check(props => <RecordSideSheet items={items} states={["s"]} resolved="d" viewer="v" onChange={noop} discussion={() => ({ comments: [] })} {...props} />);
});

test("project cards link without opening an editor or showing a page create button", () => {
  const tasks = rows.map(r => ({ ...r, team: "t", column: "c", steps: [] }));
  const { html, sample } = check(props => <ProjectHub tasks={tasks} columns={[{ id: "c", title: "c" }]} name="n" path="p" status="s" deadline={at} destination="d" people={[]} online={[]} create={() => tasks[0]} onChange={noop} onShare={noop} {...props} />, false);
  expect(sample).toMatch(/<h2\b/);
  expect(html).not.toMatch(/<h2\b|<form\b|<textarea\b/);
  expect(buttons(html)).toBeLessThan(buttons(sample));
});

test("narrow issue, directory, review and support lists link without stacked previews", () => {
  const issues = rows.map(r => ({ ...r, team: "t", author: "a", opened: at, description: "d", state: "s", priority: "low" as const, owner: null, labels: [], due: null, points: 1, comments: [] }));
  check(props => <IssueSplit cycle={{ name: "n", project: "p", from: at, to: at }} team="t" viewer="v" issues={issues} states={[{ id: "s", label: "s", stage: "active" }]} people={[]} labels={[]} onEdit={noop} {...props} />);
  const people = rows.map(r => ({ ...r, team: "t", zone: "UTC", location: "x", start: at }));
  check(props => <OrgDirectory people={people} now={at} {...props} />);
  const items = rows.map(r => ({ ...r, who: r.name, since: at, facts: [], actions: [] }));
  check(props => <ApprovalsInbox items={items} events={[]} rules={[]} onDecide={noop} {...props} />);
  const messages = rows.map(r => ({ ...r, customer: { ...r, detail: "d" }, subject: r.title, body: "b", draft: "", reason: "x" }));
  const support = check(props => <SupportInbox groups={[{ label: "g", messages }]} label="l" onSend={noop} {...props} />);
  expect(support.html).not.toContain("<textarea");
});
