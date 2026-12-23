import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { history, volumes } from "@/house/reliability/day-series";
import { readings } from "@/house/reliability/health";
import { LimitBars } from "@/house/reliability/limit-bars";
import { bullet, busiest, trace } from "@/house/reliability/meters";
import { parseStamp, partitions, previewEvents } from "@/house/reliability/repair";

describe("reliability", () => {
  test("timeouts lead, zero isn't a timeout, exact target is healthy and ties are stable", () => {
    const rows = [0,100,null,101].map((ms,i) => ({ ms, target: 100, label: String(i), id: String(i) }));
    expect(readings({ kind: "service", rows }).map(item => [item.id,item.rank])).toEqual([["2",2],["3",1],["0",0],["1",0]]);
    expect(rows[0].ms).toBe(0);
  });
  test("freshness has an inclusive SLA; a never-loaded source isn't fresh", () => {
    const rows = ["2026-12-01T10:00Z",null,"2026-12-01T09:59:59Z"].map((updated,i) => ({ updated, slaMinutes: 60, label: String(i), id: String(i) }));
    expect(readings({ kind: "table", rows, now: "2026-12-01T11:00Z" }).map(r => r.rank)).toEqual([1,1,0]);
  });
  test("missing days don't imply uninterrupted service", () => {
    expect(history([{ date: "2024-02-29", down: 1, slow: 20 }], "2024-03-01", 3).map(p => p.rank)).toEqual([-1,2,-1]);
    expect(volumes([{ date: "2024-03-01", rows: 0, previous: null }])[0]).toMatchObject({ height: 0, prior: null });
    expect(volumes([])).toEqual([]);
  });
  test("forecast never masks overspend and zero budgets have a finite scale", () => {
    expect(bullet(0,0)).toMatchObject({ end: "0%", tick: "0%", excess: 0 });
    expect(bullet(200,100,50)).toMatchObject({ end: "100%", tick: "50%", excess: 100 });
    expect(bullet(80,100,125)).toMatchObject({ spent: "64%", tick: "80%", excess: 25 });
    expect(renderToStaticMarkup(<LimitBars label="Cost" kind="spend" budget={0} forecast={0} spent={0} workloads={[]} />)).not.toContain("NaN");
  });
  test("rank hosts by peak and measure wall time rather than adding parallel work", () => {
    expect(busiest([{ id: "a", label: "A", cpu: 0.1, memory: 0.1 }, { id: "b", label: "B", cpu: 0, memory: 1 }])[0].id).toBe("b");
    expect(trace([]).duration).toBe(0);
    expect(trace([0,4].map(start => ({ start, duration: 6, id: String(start), label: "", critical: true })))).toMatchObject({ duration: 10, longest: 6 });
  });
  test("ties retain arrival order and offsets compare by instant", () => {
    const events = ["2026-01-01T12:00Z","2026-01-01T10:00-02:00","2026-01-01T11:00Z"].map((at,i) => ({ at, key: "x", id: String(i) }));
    expect(previewEvents(events, "first").find(e => e.keep)?.id).toBe("2");
    expect(previewEvents(events, "last").find(e => e.keep)?.id).toBe("1");
    expect(previewEvents([], "last")).toEqual([]);
  });
  test("parse strict wall times, reject impossible dates and mixed separators", () => {
    expect(parseStamp("2/29/2024 9:05","mdy")).toEqual({ iso: "2024-02-29T09:05:00" });
    expect(parseStamp("29.02.2025","dmy")).toEqual({ problem: "date" });
    expect(parseStamp("2024-01-01 24:00","ymd")).toEqual({ problem: "time" });
    expect(parseStamp("2024-01/01","ymd")).toEqual({ problem: "format" });
    expect(parseStamp("","ymd")).toEqual({ problem: "format" });
  });
  test("queue only explicit, valid gaps once within inclusive bounds", () => {
    const range = { from: "2024-02-29", to: "2024-03-01" };
    expect(partitions([range.to,range.from,range.to,"2024-02-30","2024-02-28"], range)).toEqual([range.from,range.to]);
    expect(partitions([], range)).toEqual([]);
  });
});
