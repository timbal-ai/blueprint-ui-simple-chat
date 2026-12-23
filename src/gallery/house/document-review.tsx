import { useState } from "react";
import { DocumentReview, type PinnedNote, type Revision } from "@/house/files/document-review";

const versions: Revision[] = ["three mornings","two mornings","one morning"].map((length,i) => ({
  id:String(i),author:i === 1 ? "Ana Ríos" : "Teo Costa",date:`2026-12-${20-i}T12:00:00Z`,
  reviewers:[{name:"Ana Ríos",approved:true},{name:"Pia Sol",approved:false},{name:"Lio Reed",approved:false}],
  paragraphs:[
    { id:"a",text:"Record the inlet at low tide from the north pier." },
    { id:"b",text:`Allow ${length} to capture the birds before the first ferry.` },
    { id:"c",text:"Leave the second microphone on the seawall until the tide turns. Collect it before the harbor opens." },
  ],
}));

export default function ReviewSample() {
  const [revisions,setRevisions] = useState(versions);
  const [notes,setNotes] = useState<PinnedNote[]>([
    {id:"n",paragraph:"b",author:"Ana Ríos",text:"Keep a spare day for wind?",votes:2,mine:false},
    {id:"m",paragraph:"c",author:"Lio Reed",text:"I can collect it on Friday.",votes:1,mine:true},
  ]);
  return <DocumentReview label="Recording plan" className="mx-auto w-full max-w-2xl" current={revisions[0]} history={revisions.slice(1)} notes={notes}
    onComment={note => setNotes([...notes,{...note,id:String(notes.length),author:"Pia Sol",votes:0,mine:false}])}
    onReact={({id,agree}) => setNotes(rows => rows.map(row => row.id !== id ? row : {...row, mine:agree,votes:row.votes+Number(agree)-Number(row.mine)}))}
    onRestore={id => {
      setRevisions([{...revisions.find(item => item.id === id)!,reviewers:revisions[0].reviewers?.map(row => ({...row,approved:false})),id:String(revisions.length),author:"Pia Sol",date:new Date().toISOString()},...revisions]);
      setNotes([]);
    }} />;
}
