import { expect, test } from "bun:test";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { AgentsOverview } from "@/house/assistant/agents-overview";
import { OperationHistory } from "@/house/delivery/operation-history";
import { RetryCosts } from "@/house/delivery/retry-costs";
import { WaitingQueue } from "@/house/delivery/waiting-queue";
import { FileBrowser } from "@/house/files/file-browser";
import { DocumentReview } from "@/house/files/document-review";
import { EquipmentBookingBoard } from "@/house/planning/equipment-booking-board";
import { ProjectTimeline } from "@/house/planning/project-timeline";
import { ServiceWalkInQueue } from "@/house/planning/service-walk-in-queue";
import { ShiftPlanner } from "@/house/planning/shift-planner";
import { TeamCalendar } from "@/house/planning/team-calendar";
import { WorkshopWaitlist } from "@/house/planning/workshop-waitlist";
import { ResponseLog } from "@/house/reliability/response-log";
import { RunTrace } from "@/house/reliability/run-trace";
import { FailureLog } from "@/house/usage/failure-log";

const date = "2026-11-02", at = `${date}T10:00:00Z`, label = "Δ";
const rows = ["a", "b"].map((id) => ({ id, name: id, label: id, at, owner: id }));
const noop = () => {};
const href = ({ id }: { id: string }) => `/records/${id}`;
const html = (block: ReactElement) => renderToStaticMarkup(<MemoryRouter>{block}</MemoryRouter>);

function check(render: (props: { page?: boolean; rowHref?: typeof href }) => ReactElement) {
  expect(html(render({}))).not.toMatch(/<a\b[^>]*href="\/records\//);
  const page = html(render({ page: true, rowHref: href }));
  for (const row of rows) expect(page).toMatch(new RegExp(`<a\\b[^>]*href="${href(row)}"`));
  expect(page).not.toMatch(/<h2\b/);
  expect(page).not.toMatch(/<button\b[^>]*>[^<]*<a\b|<a\b[^>]*>[^<]*<button\b/);
  return page;
}

test("planning links leave the schedule controls available", () => {
  const steps = rows.map((r) => ({ ...r, start: date, end: date }));
  for (const onChange of [undefined, noop]) {
    const page = check((props) => <ProjectTimeline {...props} label={label} now={at} steps={steps} onChange={onChange} />);
    expect(page).toMatch(/<button\b[^>]*aria-pressed=/);
  }
  check((props) => <ShiftPlanner {...props} label={label} from={date} people={rows.map((r) => ({ ...r, target: 8 }))} shifts={[]} onPublish={noop} />);
  check((props) => <TeamCalendar {...props} label={label} members={rows.map((r) => ({ ...r, days: [] }))} day={date} duration={30} onBook={noop} onCancel={noop} />);
  check((props) => <TeamCalendar {...props} label={label} members={rows} from={date} start={480} end={1020} zone="UTC" events={[]} onMeet={noop} />);
  check(({ page, rowHref }) => <EquipmentBookingBoard page={page} rowHref={rowHref && ((r) => rowHref({ id: r.item }))}
    label={label} date={date} request="R" from={8} to={17} initialStart={9} initialEnd={10} items={rows}
    bookings={rows.map((r) => ({ ...r, item: r.id, title: r.id, start: 9, end: 10 }))} onReserve={noop} />);
});

test("queues and delivery logs link records independently of confirmations", () => {
  check((props) => <WorkshopWaitlist {...props} label={label} requests={rows.map((r) => ({ ...r, state: "waiting" }))} capacity={3} enrolled={1} onOffer={noop} />);
  check(({ page, rowHref }) => <ServiceWalkInQueue page={page} rowHref={rowHref && ((id) => rowHref({ id }))} label={label} counters={[]} waiting={["a", "b"]} onAction={noop} />);
  for (const compact of [true, false]) check((props) => <OperationHistory {...props} compact={compact} label={label}
    items={rows.map((r) => ({ ...r, status: "done", reference: r.id, author: r.name, place: r.id, durationMs: 10 }))} />);
  check((props) => <WaitingQueue {...props} label={label} now={at} targetMinutes={5} items={rows.map((r) => ({ ...r, detail: r.id }))} />);
  check((props) => <RetryCosts {...props} label={label} pauseLabel="P" onPause={noop}
    items={rows.map((r) => ({ ...r, runs: 5, recovered: 1, retries: 1, minutes: 2, paused: false }))} />);
});

test("run, incident and failure names are real record links", () => {
  check((props) => <RunTrace {...props} label={label} started={at} medianSeconds={1} steps={rows.map((r) => ({ ...r, start: 0, duration: 2, critical: true }))} />);
  check((props) => <AgentsOverview {...props} label={label} runs={rows.map((r) => ({ ...r, agent: r.id, task: r.id, state: "done", entries: [], retries: 0 }))} />);
  check((props) => <ResponseLog {...props} label={label} severity="1" phase="2" commander="C" events={rows.map((r) => ({ ...r, title: r.id }))} onPost={noop} />);
  check((props) => <FailureLog {...props} label={label} subject="S" entries={rows.map((r) => ({ ...r, failed: true, reason: r.id }))} />);
});

test("file routes replace legacy hrefs and leave upload to the page; revisions still compare", () => {
  const entries = rows.map((r) => ({ ...r, bytes: 1, href: `/old/${r.id}` }));
  const drive = { label, entries, used: 2, capacity: 5, onUpload: noop };
  expect(html(<FileBrowser {...drive} />)).toContain('href="/old/a"');
  const page = check((props) => <FileBrowser {...props} {...drive} onNew={noop} />);
  expect(page).not.toMatch(/<button\b/);
  expect(page).not.toContain('href="/old/');
  const [current, previous] = rows.map((r) => ({ ...r, date: at, paragraphs: [], author: r.name }));
  const review = { label, current, history: [previous], notes: [], onComment: noop, onReact: noop, onRestore: noop };
  const history = check((props) => <DocumentReview {...props} {...review} filters={{ tab: "history", version: "", selected: "" }} />);
  expect(history).toMatch(/<button\b[^>]*aria-pressed="false"/);
});
