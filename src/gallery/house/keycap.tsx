import { useState } from "react";
import { Keycap } from "@/house/menu/keycap";

export default function Sample() {
  const [index, setIndex] = useState(0);
  const cards = ["Arrival log", "Loading order", "Shift notes"];
  return <div className="flex items-center justify-center gap-4 text-body" onKeyDown={e => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      setIndex((index + (e.key === "ArrowLeft" ? 2 : 1)) % cards.length);
    }
  }}>
    <Keycap label="←" keyName="ArrowLeft" onPress={() => setIndex((index + 2) % cards.length)} />
    <span className="w-28 text-center" aria-live="polite">{cards[index]}</span>
    <Keycap label="→" keyName="ArrowRight" onPress={() => setIndex((index + 1) % cards.length)} />
  </div>;
}
