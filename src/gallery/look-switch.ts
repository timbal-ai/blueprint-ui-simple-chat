import { useEffect } from "react";

import { config } from "@/app/config";
import type { LookConfig } from "@/house/config";
import { applyLook } from "@/house/look";

/** An example of the gallery wears a look of its own while it is open: a product sets one, once, in `src/app/config.ts`. */
export function useExampleLook(look: LookConfig) {
  const { accent, nav, rail, corners } = look;
  useEffect(() => {
    applyLook({ accent, nav, rail, corners });
    return () => applyLook(config.look);
  }, [accent, nav, rail, corners]);
}
