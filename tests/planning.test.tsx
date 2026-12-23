import { describe, expect, test } from "bun:test";
import { advanceQueue, nextOffer, seatBalance, type SeatRequest } from "@/house/planning/capacity";
import { localClock, monday, overlapDay, schedule, type Interview } from "@/house/planning/schedule";
import { destination, pasteBlock, quantity, sum } from "@/house/planning/sheet-model";

describe("planning sheet", () => {
  test("paste is atomic; a blank resets a cell and a trailing newline adds no row", () => {
    const grid = [["8","9"],["7","6"]];
    expect(pasteBlock(grid,0,0,"-2\t1,5\r\n\t0\r\n")).toEqual([["-2","1.5"],["0","0"]]);
    expect(pasteBlock(grid,1,1,"2\t3")).toBe("outside");
    expect(pasteBlock(grid,0,0,"2\t3\n4")).toBe("outside");
    expect(pasteBlock(grid,0,0,"1\t=2")).toBe("invalid");
    expect(grid).toEqual([["8","9"],["7","6"]]);
  });
  test("precision and bounds", () => {
    expect(sum([0.1,0.2])).toBe(0.3);
    expect(sum([])).toBe(0);
    expect(quantity("0")).toBe(0);
    expect(quantity("1.222")).toBeNaN();
    expect(quantity("12345678901")).toBeNaN();
  });
  test("Tab crosses a row but leaves the sheet at its ends; arrows stay in bounds", () => {
    expect(destination(0,2,4,"Tab",true)).toBeNull();
    expect(destination(3,2,4,"Tab",false)).toBeNull();
    expect(destination(1,2,4,"Tab",false)).toBe(2);
    expect(destination(1,2,4,"ArrowRight",false)).toBe(1);
    expect(destination(1,2,4,"Enter",false)).toBe(3);
    expect(destination(2,2,4,"Enter",true)).toBe(0);
  });
});

describe("local work on a UTC axis", () => {
  const ny = { label: "NY",zone: "America/New_York",from: 540,to: 1020 };
  test("New York moves before Europe in March", () => {
    const cities = [ny,{ ...ny, zone: "Europe/London" }];
    expect(overlapDay("2026-03-06",cities).filter(h => h.shared)).toHaveLength(3);
    expect(overlapDay("2026-03-09",cities).filter(h => h.shared)).toHaveLength(4);
    expect(overlapDay("2026-03-30",cities).filter(h => h.shared)).toHaveLength(3);
    expect(overlapDay("2026-03-09",[]).some(h => h.shared)).toBe(false);
  });
  test("a repeated hour has two different offsets and midnight advances the local date", () => {
    const hours = overlapDay("2026-11-01",[{ ...ny,from: 60,to: 120 }]);
    expect(hours.filter(h => h.shared).map(h => h.locals[0].time)).toEqual(["01:00","01:00"]);
    expect(hours[5].locals[0].offset).not.toBe(hours[6].locals[0].offset);
    expect(localClock("Asia/Kolkata")(Date.parse("2026-11-01T18:30Z"))).toMatchObject({ date: "2026-11-02",time: "00:00" });
  });
  test("partial hours do not count; overnight shifts belong to their start day", () => {
    expect(overlapDay("2026-03-09",[{ ...ny,zone: "Asia/Kolkata" }])[11].shared).toBe(false);
    const overnight = [{ ...ny,zone: "UTC",from: 1320,to: 120,weekdays: [1] }];
    expect(overlapDay("2026-03-10",overnight).filter(h => h.shared)).toHaveLength(2);
    expect(monday("2026-01-04")).toBe("2025-12-29");
  });
  test("elapsed interview time skips the spring gap; touching endpoints do not conflict", () => {
    const session: Interview = { id: "x",label: "Review",interviewer: "A",zone: ny.zone,duration: 30,busy: [{ start: "2026-03-08T07:15Z",end: "2026-03-08T07:30Z" }] };
    const plan = schedule("2026-03-08T06:45Z",[session,session]);
    expect(plan[0]).toMatchObject({ from: {time:"01:45"},to:{time:"03:15"},conflict:false });
    expect(plan[1].start).toBe(plan[0].end);
    expect(plan[1].conflict).toBe(true);
    expect(schedule("2026-03-08T06:45Z",[])).toEqual([]);
  });
});

describe("capacity and service order", () => {
  test("an invitation reserves the last seat until declined; ties use supplied order", () => {
    const requests: SeatRequest[] = ["b","a"].map(id => ({id,label:id,state:"waiting"}));
    expect(nextOffer(0,0,requests)).toBeUndefined();
    expect(nextOffer(1,2,requests)).toBeUndefined();
    expect(nextOffer(2,1,requests)?.id).toBe("b");
    requests[0].state = "pending";
    expect(nextOffer(2,1,requests)).toBeUndefined();
    requests[0].state = "declined";
    expect(nextOffer(2,1,requests)?.id).toBe("a");
    expect(nextOffer(2,1,[])).toBeUndefined();
  });
  test("another desk keeps its ticket; stale calls fail", () => {
    const desks = [{ id:"x",label:"X",ticket:"1" },{ id:"y",label:"Y" }];
    const call = { type:"call" as const,counter:"y",ticket:"2" };
    expect(advanceQueue(desks,[],call)).toBeNull();
    expect(advanceQueue(desks,["3","2"],call)).toBeNull();
    const served = advanceQueue(desks,["2","3"],call)!;
    expect(advanceQueue(served.counters,served.waiting,call)).toBeNull();
    const absent = advanceQueue(served.counters,served.waiting,{...call,type:"absent"})!;
    expect(absent.counters[0].ticket).toBe("1");
    expect(absent.counters[1].ticket).toBeUndefined();
    expect(absent.waiting).toEqual(["3"]);
  });
  test("exact fit, empty and over capacity", () => {
    const room = { id:"a",label:"A",rows:[2,3] };
    expect(seatBalance(room,5).remaining).toBe(0);
    expect(seatBalance(room,6).remaining).toBe(-1);
    expect(seatBalance({...room,rows:[]},1).remaining).toBe(-1);
  });
});
