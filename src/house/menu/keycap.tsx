import { useEffect, useState } from "react";
import "@/styles/launch-menu.css";

/** Reflect a physical key without intercepting typing or executing a shortcut twice. */
export function Keycap({ label, keyName, pressed, onPress }: {
  label: string; keyName?: string; pressed?: boolean; onPress?: () => void;
}) {
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!keyName) return;
    const release = () => setHeld(false);
    function reflect(event: KeyboardEvent) {
      if (event.key.toLowerCase() === keyName?.toLowerCase()) setHeld(event.type === "keydown");
    }
    window.addEventListener("keydown", reflect);
    window.addEventListener("keyup", reflect);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", reflect);
      window.removeEventListener("keyup", reflect);
      window.removeEventListener("blur", release);
    };
  }, [keyName]);
  const face = <kbd className="launch-key" data-held={pressed ?? held}><span>{label}</span></kbd>;
  return onPress ? <button className="inline-grid min-h-8 min-w-8 place-items-center rounded-lg max-sm:min-h-11 max-sm:min-w-11" type="button" onClick={onPress}>{face}</button> : face;
}
