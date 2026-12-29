import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { words } from "@/house/locale";
import { CallPanel } from "@/house/conversation/call-panel";
import { CallTranscript } from "@/house/conversation/call-transcript";
import { ConversationViewer, type Conversation } from "@/house/conversation/conversation-viewer";
import { activeLine, matches, recordingPath, results } from "@/house/conversation/model";
import { driveUsage } from "@/house/files/drive-model";

const thread: Conversation = {
  id:"one",customer:"Nina",subject:"Return label",channel:"Chat",messages:[
    {id:"1",speaker:"Nina",role:"customer",text:"Do you have an A+ size?",at:"2026-01-01T12:00Z"},
    {id:"2",speaker:"Leo",role:"note",text:"Hold A+ until Friday.",at:"2026-01-03T12:00Z",
      attachments:[{name:"Unsafe",href:"javascript:alert(1)"},{name:"Guide",href:"/guide"}]},
    {id:"3",speaker:"Leo",role:"staff",text:"Yes."},
  ],
};

test("find literal terms without swallowing adjacent hits or corrupting original offsets",()=>{
  expect(matches("A+a+", " a+ ")).toEqual([{start:0,end:2},{start:2,end:4}]);
  expect(matches("İx","x")).toEqual([{start:1,end:2}]);
  expect(matches(""," ")).toEqual([]);
  expect(matches("([","([")).toHaveLength(1);
});
test("return one matching line per conversation, most recent first inside the thread",()=>{
  expect(results([thread],"a+")[0].row?.id).toBe("2");
  expect(results([thread],"Nina")[0].row?.id).toBe("3");
  expect(results([thread],"absent")).toEqual([]);
  const long = {...thread,messages:[{...thread.messages[0],text:"x".repeat(1000)+"needle"}]};
  expect(results([long],"needle")[0].excerpt).toContain("needle");
  expect(results([{...thread,messages:[]}],"")).toHaveLength(1);
});
test("private notes are distinct, attachments use safe links and one match is active",()=>{
  const html = renderToStaticMarkup(<ConversationViewer conversation={thread} initialQuery="A+" initialId="2" />);
  expect(html).toContain(words.parts.talk.viewer.note);
  expect(html).not.toContain("javascript:");
  expect(html).toContain('href="/guide"');
  expect(html).toContain("noopener noreferrer");
  expect(html.match(/<mark /g)).toHaveLength(2);
  expect(html.match(/data-active="true"/g)).toHaveLength(1);
});
test("recordings accept only root-relative paths, even with control characters",()=>{
  for (const path of ["//host/file","/\\host/file","/\t/host/file","https://other.invalid","data:text/plain,hi",""]) expect(recordingPath(path)).toBeUndefined();
  expect(recordingPath("/api/audio/123")).toBe("/api/audio/123");
  const html = renderToStaticMarkup(<CallTranscript label="Call" lines={[]} src="//host/audio" />);
  expect(html).not.toContain("host/audio");
  expect(html).toContain(words.parts.talk.transcript.unavailable);
});
const said = [
  {id:"1",seconds:0,speaker:"Noa",text:"Pier office."},
  {id:"2",seconds:4,speaker:"Lena",text:"Two bikes."},
  {id:"3",seconds:7,speaker:"Lena",text:"Is it good if the boat is cancelled?"},
];
test("a call reads as one conversation: a name once a turn, what happened at its line, and nothing to press without audio",()=>{
  const html = renderToStaticMarkup(<CallTranscript label="Call" lines={said} moments={[{id:"m",seconds:8,label:"Unanswered",open:true}]} summary="Asks about bikes." />);
  expect(html.match(/>Lena</g)).toHaveLength(1);
  expect(html.match(/Unanswered/g)).toHaveLength(2);
  expect(html.indexOf("cancelled?")).toBeLessThan(html.lastIndexOf("Unanswered"));
  expect(html).not.toContain("<button");
  expect(html).not.toContain("searchbox");
  expect(html).toContain("Asks about bikes.");
});
test("with a recording every line and moment takes the voice there; a long call can be searched",()=>{
  const long = Array.from({length:13},(_,i)=>({id:String(i),seconds:i*3,speaker:i%2 ? "Lena" : "Noa",text:`Line ${i}`}));
  // Not the API's: the browser plays it by itself, so it is ready at once.
  const html = renderToStaticMarkup(<CallTranscript label="Call" lines={long} moments={[{id:"m",seconds:8,label:"Transfer"}]} src="/samples/call.mp3" />);
  expect(html.match(/<button type="button"/g)!.length).toBeGreaterThanOrEqual(14);
  expect(html).toContain("searchbox");
});
test("a call followed from outside has no microphone and cannot be hung up",()=>{
  const live = {name:"Lena",detail:"NP-482",elapsedMs:1000,lines:said};
  expect(renderToStaticMarkup(<CallPanel {...live} />)).not.toContain("<footer");
  const own = renderToStaticMarkup(<CallPanel {...live} onMute={() => {}} onHangUp={() => {}} />);
  expect(own).toContain(words.parts.talk.call.mute);
  expect(own).toContain(words.parts.talk.call.end);
});
test("the playhead respects leading silence, ties and the last line",()=>{
  const lines = [{seconds:2},{seconds:5},{seconds:5}];
  expect(activeLine([],0)).toBe(-1);
  expect([0,2,4.9,5,100].map(t=>activeLine(lines,t))).toEqual([-1,0,0,2,2]);
});
test("nested folders count leaves once; unseen usage stays separate",()=>{
  const file = {id:"1",name:"X",bytes:9,href:"/x",kind:"Audio",owner:"Ana"};
  const folder = {id:"2",name:"A",owner:"Ana",children:[file]};
  const usage = driveUsage([folder],12,"Other");
  expect(usage.sizes.get(folder)).toBe(9);
  expect(usage.kinds).toEqual([["Audio",9],["Other",3]]);
  expect(driveUsage([],0,"Other").total).toBe(0);
});
