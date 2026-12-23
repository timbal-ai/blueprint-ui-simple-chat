import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { characters, mergeParagraphs, redactedText, toggle } from "@/house/files/document-model";
import { FileBrowser } from "@/house/files/file-browser";
import { iconArchive, manifest } from "@/house/files/icon-package";
import { insert, move } from "@/house/files/sequence";
import { chapterSpans, firstSentence, overlap, parseTime, timestamp, validSpan } from "@/house/files/timecodes";

describe("recording edits", () => {
  test("millisecond timestamps round trip across the hour", () => {
    for (const ms of [0,1,500,60000,3600042,4831200]) expect(parseTime(timestamp(ms))).toBe(ms);
    expect(parseTime("02:03,5")).toBe(123500);
    for (const invalid of ["", "0:60", "-2", "1:02:03:04", "0.0012", "0:"]) expect(parseTime(invalid)).toBeNaN();
  });
  test("empty, backward and out-of-bounds spans cannot be submitted", () => {
    for (const [start,end] of [[0,0],[1,0],[-1,5],[0,11],[NaN,1]]) expect(validSpan({start,end},10)).toBe(false);
    expect(validSpan({start:0,end:10},10)).toBe(true);
  });
  test("adjacency is not overlap; a nested cue counts only its own length", () => {
    expect(overlap({start:0,end:10},{start:10,end:20})).toBe(0);
    expect(overlap({start:0,end:10},{start:2,end:5})).toBe(3);
  });
  test("chapter durations are derived after sorting; coincident marks fail validation", () => {
    const mark = (start: number) => ({start,title:String(start)});
    expect(chapterSpans([],100)).toEqual([]);
    expect(chapterSpans([mark(40),mark(0),mark(20)],100).map(row => row.end-row.start)).toEqual([20,20,60]);
    expect(chapterSpans([mark(40),mark(40)],100).every(span => validSpan(span,100))).toBe(false);
  });
  test("clip title follows the first sentence across line breaks", () => {
    const lines = ["Skip.", "At", "last! Wait."].map((text,i) => ({text,start:i,end:i+1}));
    expect(firstSentence(lines,{start:1,end:3})).toBe("At last!");
  });
});

describe("documents", () => {
  test("redaction uses original offsets and keeps whitespace verbatim", () => {
    const first = {start:0,end:2,replacement:"[first]"};
    const last = {start:4,end:5,replacement:"[last]"};
    expect(redactedText("AB \nC", [last,first])).toBe("[first] \n[last]");
    expect(redactedText("AB", [first,first])).toBeNull();
    expect(redactedText("AB", [last])).toBeNull();
    expect(redactedText("😀", [{...first,end:1}])).toBeNull();
    expect(redactedText("", [])).toBe("");
  });
  test("only differing edits to the same paragraph ask for a decision", () => {
    const row = { id:"a",base:"one",local:"two",remote:"three" };
    const rows = [row,{...row,id:"b",local:"one"},{...row,id:"c",remote:"two"}];
    expect(mergeParagraphs(rows,new Map()).map(r => r.side)).toEqual([undefined,"remote","local"]);
    expect(mergeParagraphs(rows,new Map([["a","local"]])).map(r => r.text)).toEqual(["two","three","two"]);
  });
  test("the translation budget counts characters, not UTF-16 units", () => {
    expect(characters("")).toBe(0);
    expect(characters("á👨‍👧")).toBe(2);
  });
  test("unsafe file links do not render, even with an empty quota", () => {
    const html = renderToStaticMarkup(<FileBrowser label="Drive" used={0} capacity={0} entries={[
      {id:"a",name:"Notes",owner:"Editor",bytes:12,href:"javascript:alert(1)"},
    ]} />);
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("NaN");
  });
});

describe("ordered output", () => {
  test("a full shortlist needs a replacement; selections stay unique", () => {
    const ids = ["a","b","c"];
    expect(insert([], "x", 0)).toEqual([]);
    expect(insert(ids,"d",3)).toEqual(ids);
    expect(insert(ids,"a",3,"c")).toEqual(ids);
    expect(insert(ids,"d",3,"b")).toEqual(["a","d","c"]);
    expect(move(ids,0,-1)).toEqual(ids);
    expect(move(ids,2,-1)).toEqual(["a","c","b"]);
    expect(ids).toEqual(["a","b","c"]);
    expect(toggle(ids,"b")).toEqual(["a","c"]);
  });
  test("archive names and dimensions match only the selected sizes", async () => {
    const files = manifest("mark",[64,16,16]);
    expect(files).toEqual([{name:"mark-16.png",width:16,height:16},{name:"mark-64.png",width:64,height:64}]);
    const archive = await iconArchive(files, async size => new Blob([String(size)]));
    const body = await archive.text();
    expect(body).toContain("manifest.json");
    expect(body).not.toContain("mark-32.png");
    expect(body).toContain(JSON.stringify(files,null,2));
  });
});
