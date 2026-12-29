import { AgentCall } from "@/house/agent/agent-call";

export default function AgentCallSample() {
  return <AgentCall agentId="support" name="Front desk" detail="Takes bookings and changes them. Try what it answers before the phones open." className="mx-auto w-full max-w-2xl" />;
}
