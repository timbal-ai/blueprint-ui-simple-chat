import { FileBrowser } from "@/house/files/file-browser";

export default function BrowserSample() {
  return <FileBrowser label="Studio drive" className="mx-auto w-full max-w-2xl" capacity={524288000} used={348127000}
    entries={[
      { id:"a", name:"Field notes", owner:"Ana Ríos", children:[
        { id:"aa", name:"April", owner:"Teo Costa", children:[] },
        { id:"ab", name:"Estuary photos", owner:"Ana Ríos", bytes:78127618, kind:"Images", href:"/gallery/house/icon-export" },
        { id:"ac", name:"Opening interview", owner:"Pia Sol", bytes:107018340, kind:"Audio", href:"/gallery/house/recording-editor" },
      ] },
      { id:"e", name:"Mixes", owner:"Pia Sol", children:[
        {id:"ea", name:"Rough cut.wav", owner:"Pia Sol", bytes:99127618, kind:"Audio", href:"/gallery/house/recording-editor"},
      ] },
      { id:"b", name:"Layout review.pdf", owner:"Teo Costa", bytes:21213210, kind:"Documents", href:"/gallery/house/document-review" },
      { id:"c", name:"Coast · Proofs", owner:"Ana Ríos", bytes:38102213, kind:"Images", href:"/gallery/house/ordered-proof" },
    ]}
    uploads={[{ id:"d",name:"Tide pools.wav",sent:1750000,bytes:2500000 }]} />;
}
