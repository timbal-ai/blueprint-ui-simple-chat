import { expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { BallotShortlist } from "@/house/access/ballot-shortlist";
import { outstanding, trade } from "@/house/access/model";
import { AttemptHistory } from "@/house/delivery/attempt-history";
import { AudienceRules } from "@/house/delivery/audience-rules";
import { ChangeDigest } from "@/house/delivery/change-digest";
import { Columns } from "@/house/delivery/frame";
import { HourlyImpact } from "@/house/delivery/hourly-impact";
import { UsageForecast } from "@/house/delivery/usage-forecast";
import { WaitingQueue } from "@/house/delivery/waiting-queue";
import { words } from "@/house/locale";

const item = { id: "a", label: "Archive", at: "2026-12-01T10:00:00Z" };
const later = { ...item, id: "b", label: "Publish", at: "2026-12-01T11:00:00Z" };
const send = () => {};

test("zero target produces one bounded gradient per request, even with future arrivals", () => {
  const html = render(<WaitingQueue label="Review" now={later.at} targetMinutes={0}
    items={[later, item].map(row => ({ ...row, detail: "Docs" }))} />);
  expect(html.indexOf("Archive")).toBeLessThan(html.indexOf("Publish"));
  expect(html.match(/<linearGradient/g)).toHaveLength(2);
  expect(html).toContain('width="100%"');
  expect(html).toContain('width="0%"');
  expect(html).not.toMatch(/Infinity|NaN/);
});

test("one hour axis also aligns shorter histories and ignores markers beyond the last bucket", () => {
  const short = render(<Columns values={[0, 0]} count={4} marker={3.5} />);
  expect(short).toContain('viewBox="0 0 40 28"');
  expect(short).toContain("M35 0v28");
  expect(render(<Columns values={[4]} marker={1} />)).not.toContain("<path");
  expect(render(<Columns values={[]} />)).toBe("");
});

test("the initial incident list is limited after ranking, not before", () => {
  const html = render(<HourlyImpact label="Issues" unit="Users" start={item.at} marker={later} limit={1}
    items={[{ ...item, detail: "first", hourly: [], affected: 0 }, { ...later, detail: "second", hourly: [85], affected: 42 }]} />);
  expect(html).toContain("second");
  expect(html).not.toContain("Archive");
  expect(html).toContain(words.work.delivery.report.all);
});

test("a zero allowance does not produce invalid widths or percentages", () => {
  const html = render(<UsageForecast label="CI" unit="min" from="2026-12-01" through="2026-12-01"
    to="2026-12-31" alert={0} allowance={0} parts={[{ ...item, amount: 0 }]} />);
  expect(html).not.toMatch(/Infinity|NaN/);
});

test("an accepted retry suppresses the pending retry and deadline", () => {
  const html = render(<AttemptHistory label="Hooks" eventId="evt" attempts={[
    { ...item, response: "old response", ok: false }, { ...later, response: "queued", ok: true, manual: true },
  ]} onRetry={send} schedule={{ next: later.at, last: later.at, remaining: 1 }} />);
  expect(html).toContain("queued");
  expect(html).not.toContain("old response");
  expect(html).not.toContain(words.work.delivery.hook.next);
  expect(html).not.toContain("<button");
});

test("unknown account fields fail closed and excluded seats never enter the total", () => {
  const html = render(<AudienceRules label="Test" onSave={send} clauses={[{ ...item, allowed: ["ok"] }]}
    examples={[{ ...item, seats: 13, values: { a: "ok" } }, { ...later, seats: 34, values: {} }]} />);
  expect(html).toContain(`13 ${words.work.delivery.rules.seats}`);
  expect(html).not.toContain(`47 ${words.work.delivery.rules.seats}`);
});

test("an empty release has no Markdown heading, even with a version supplied", () => {
  const html = render(<ChangeDigest label="Notes" release={{ context: "Mobile", file: "notes.md", heading: "v16" }}
    entries={[{ ...item, section: "omit" }, { ...later, label: "  ", section: "fix" }]} />);
  expect(html).not.toContain("# v16");
  expect(html).toContain(words.work.delivery.digest.empty);
});

test("an imported ballot drops unknown votes and respects both limits", () => {
  const html = render(<BallotShortlist title="Choose" ideas={[item, later]} onSubmit={send}
    initialVotes={["gone", "a", "a", "a", "b", "b"]} />);
  expect(html).toContain("2 / 1");
  expect(html).toContain(words.work.access.team.complete);
});

test("certification blocks an otherwise exact fit; changed owners invalidate a readback", () => {
  const from = { ...item, hours: 6, capacity: 5, certificates: ["pump"] };
  const to = { ...later, hours: 4, capacity: 5, certificates: [] };
  expect(trade(from, to, { ...item, hours: 1, certificate: "pump" })).toMatchObject({ allowed: false, qualified: false });
  const answers = new Map([[item.id, { read: true, owner: later.id, acknowledged: true }]]);
  expect(outstanding([{ ...item, critical: true }], [item], answers)).toBe(1);
  expect(outstanding([{ ...item, critical: true }], [later], answers)).toBe(0);
});
