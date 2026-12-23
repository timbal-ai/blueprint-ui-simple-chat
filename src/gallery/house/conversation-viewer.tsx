import { ConversationViewer } from "@/house/conversation/conversation-viewer";
import { threads } from "./talk-data";

export default function ViewerSample() {
  return <ConversationViewer className="mx-auto w-full max-w-xl" conversation={threads[0]}
    facts={<div className="flex flex-wrap justify-between gap-2"><span>Booking NP-482</span><span>2 adults · 2 bicycles</span></div>} />;
}
