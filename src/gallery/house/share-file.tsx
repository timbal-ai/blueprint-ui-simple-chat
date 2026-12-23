import { useState } from "react";
import { ShareFile, type FileMember } from "@/house/files/share-file";

export default function ShareSample() {
  const [open,setOpen] = useState(false);
  const [people,setPeople] = useState<FileMember[]>([
    { name:"Ana Ríos",email:"ana@example.org",role:"owner" },
    { name:"Pia Sol",email:"pia@example.org",role:"edit" },
    { name:"Teo Costa",email:"teo@example.org",role:"view" },
  ]);
  return <ShareFile label="Field guide.pdf" className="mx-auto w-full max-w-lg" members={people} publicView={open} onAccess={setOpen}
    onInvite={member => setPeople([...people,{...member,name:member.email}])} />;
}
