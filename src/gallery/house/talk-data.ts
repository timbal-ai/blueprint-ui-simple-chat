import type { Conversation } from "@/house/conversation/conversation-viewer";

export const threads: Conversation[] = [
  { id:"a", subject:"Earlier ferry to North Pier", customer:"Lena Vale", channel:"Web chat", messages:[
    { id:"1", speaker:"Lena Vale", role:"customer", at:"2026-12-20T15:08Z", text:"Could we take the first ferry on Friday? We have two bikes." },
    { id:"2", speaker:"Harbor", role:"assistant", at:"2026-12-20T15:09Z", text:"I’ll ask the pier team to check the bike racks before we move your booking." },
    { id:"3", speaker:"Nico West", role:"note", at:"2026-12-20T15:22Z", text:"Two racks left on the 08:10 ferry. Hold until noon tomorrow." },
    { id:"4", speaker:"Nico West", role:"staff", at:"2026-12-21T07:43Z", text:"Both bikes fit. The first ferry leaves at 08:10 from gate C. Does that work?", attachments:[{name:"Boarding guide",href:"/gallery/house/document-review"}] },
    { id:"5", speaker:"Lena Vale", role:"customer", at:"2026-12-21T08:02Z", text:"Yes, 08:10 is perfect. Thank you!" },
  ] },
  { id:"b",subject:"Lost canvas bag",customer:"Rui Teal",channel:"Email",messages:[
    { id:"1",speaker:"Rui Teal",role:"customer",at:"2026-12-20T13:08Z",text:"I left a green bag on the noon ferry. Has anyone handed it in?" },
  ] },
  { id:"c",subject:"Winter timetable",customer:"Ira Snow",channel:"Web chat",messages:[
    { id:"1",speaker:"Ira Snow",role:"customer",at:"2026-12-20T11:09Z",text:"Is the last boat from North Pier still at seven on Sundays?" },
  ] },
];

export const speech = [
  {id:"1",speaker:"Noa Hill",seconds:0,text:"Pier office, this is Noa. How can I help?"},
  {id:"2",speaker:"Lena Vale",seconds:4,text:"We’re on the early boat with two bikes. Where do we check in?"},
  {id:"3",speaker:"Noa Hill",seconds:10,text:"Take the ramp beside gate C. We’ll scan both tickets there."},
  {id:"4",speaker:"Lena Vale",seconds:16,text:"Should we get there before eight?"},
  {id:"5",speaker:"Noa Hill",seconds:19,text:"Yes, please arrive by 07:50 so we can secure the bikes."},
  {id:"6",speaker:"Noa Hill",seconds:25,text:"I’ll put both of you on the list for the early gate."},
  {id:"7",speaker:"Lena Vale",seconds:30,text:"Perfect. And is the ticket still good if the boat is cancelled?"},
  {id:"8",speaker:"Noa Hill",seconds:35,text:"I’d have to check that with the ticket office. I’ll write to you today."},
];

/** What happened in that call, each at its second. */
export const moments = [
  {id:"gate",seconds:10,label:"Gate C agreed"},
  {id:"refund",seconds:30,label:"Refund question unanswered",open:true},
];
