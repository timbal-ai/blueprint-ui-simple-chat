import { useState } from "react";
import { ConversationSearch } from "@/house/conversation/conversation-search";
import { ConversationViewer } from "@/house/conversation/conversation-viewer";
import { Button } from "@/stacks/ui/button";
import { threads } from "./talk-data";

export default function SearchSample() {
  const [selection,setSelection] = useState<{id:string; message?:string; query:string}>();
  const thread = threads.find(row => row.id === selection?.id);
  return <div className="mx-auto w-full max-w-xl">
    <ConversationSearch className={thread ? "hidden" : undefined} conversations={threads} onOpen={(id,message,query) => setSelection({id,message,query})} />
    {thread && <>
      <Button className="mb-3" variant="outline" onClick={() => setSelection(undefined)}>Back to results</Button>
      <ConversationViewer conversation={thread} initialId={selection?.message} initialQuery={selection?.query} />
    </>}
  </div>;
}
