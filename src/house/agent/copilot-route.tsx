import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useCopilot } from "@/house/agent/copilot-state";

/**
 * `/chat`: the copilot at full width, at an address of its own. A prompt
 * handed over in the navigation's state (`navigate("/chat", { state: { prompt } })`)
 * is the conversation's first message. Docking or closing it there goes home,
 * with the panel as it was left; going to another page leaves it as it was
 * before coming. The shell already has its row (the assistant's name), so this
 * address never has another in `app/nav.ts`.
 */
export function CopilotRoute() {
  const { open, layout, setLayout, ask } = useCopilot();
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const prompt = (state as { prompt?: unknown } | null)?.prompt;
  const asked = useRef(false);
  const arrived = useRef(false);

  useEffect(() => {
    setLayout("full");
    if (asked.current || typeof prompt !== "string") return;
    asked.current = true;
    ask(prompt);
    // The prompt rides in history.state, which outlives a reload: drop it once asked.
    navigate(pathname, { replace: true, state: null });
  }, [prompt, pathname, setLayout, ask, navigate]);

  useEffect(() => {
    if (open && layout === "full") arrived.current = true;
    else if (arrived.current) navigate("/", { replace: true });
  }, [open, layout, navigate]);

  return null;
}
