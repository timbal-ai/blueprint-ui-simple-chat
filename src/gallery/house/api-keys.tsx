import { useState } from "react";
import { ApiKeys, type KeySummary } from "@/house/access/api-keys";

export default function KeysSample() {
  const [keys, setKeys] = useState<KeySummary[]>([
    { id: "a", label: "Nightly inventory", lastFour: "C8ar", requests: 12380 },
    { id: "b", label: "Test warehouse", lastFour: "D2pq", requests: 0 },
  ]);
  return <ApiKeys keys={keys} onRevoke={(id) => setKeys(keys.filter((key) => key.id !== id))} onCreate={(label) => {
    const example = `example_${crypto.randomUUID()}`;
    setKeys([...keys, { id: crypto.randomUUID(), label, lastFour: example.slice(-4), requests: 0 }]);
    return example;
  }} />;
}
