import { useCallback, useEffect, useState } from "react";

import { apiFetch, isApiPath } from "@/lib/api/request";
import { recordingPath } from "./model";

export interface Recording {
  /** `saving`: the call has ended and its audio is on its way. `missing`: nobody recorded it. */
  state: "none" | "loading" | "ready" | "saving" | "missing" | "failed";
  src?: string;
  /** The shape of the voices, read from the audio itself. */
  peaks?: number[];
  retry: () => void;
}

/** Enough for a bar every few pixels on the widest page. */
const BARS = 360;
/** About twenty minutes at a call's bitrate: beyond it, working out the shape would cost more memory than it is worth. */
const SHAPED = 5_000_000;
const AGAIN_MS = 5_000;

async function shapeOf(audio: Blob): Promise<number[] | undefined> {
  if (audio.size > SHAPED) return undefined;
  try {
    const sound = await new OfflineAudioContext(1, 1, 8000).decodeAudioData(await audio.arrayBuffer());
    // A call can be kept with each voice on a channel of its own: a bar is the louder of them.
    const channels = Array.from({ length: sound.numberOfChannels }, (_, index) => sound.getChannelData(index));
    const slice = Math.max(1, Math.floor(sound.length / BARS));
    const loud = Array.from({ length: BARS }, (_, bar) => Math.max(...channels.map((samples) => {
      let sum = 0;
      for (let i = bar * slice; i < Math.min(samples.length, (bar + 1) * slice); i++) sum += samples[i] * samples[i];
      return Math.sqrt(sum / slice);
    })));
    const most = Math.max(...loud);
    // Said quietly is still said: the low voices are drawn taller than they measure.
    return most > 0 ? loud.map((value) => Math.sqrt(value / most)) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The audio of a call, from the product's own API. An `<audio src>` carries no session, so one that points at `/api/…`
 * is refused; this reads it as every other read does and hands the player an address of this tab. The API answers 200
 * with the audio, 202 while it is still being saved (it is asked again) and 404 when the call was not recorded.
 */
export function useRecording(path: string | undefined): Recording {
  const [attempt, setAttempt] = useState(0);
  const [found, setFound] = useState<{ key: string; state: Recording["state"]; src?: string; peaks?: number[] }>();
  const safe = path && recordingPath(path);
  const remote = Boolean(safe && isApiPath(safe));
  const key = `${safe} ${attempt}`;

  useEffect(() => {
    if (!safe || !remote) return;
    const stop = new AbortController();
    let src: string | undefined;
    let timer: number | undefined;
    const settle = (next: { state: Recording["state"]; src?: string; peaks?: number[] }) => {
      if (!stop.signal.aborted) setFound({ key, ...next });
    };
    void (async () => {
      try {
        const answer = await apiFetch(safe, { signal: stop.signal });
        if (answer.status === 202) {
          settle({ state: "saving" });
          timer = window.setTimeout(() => setAttempt((count) => count + 1), AGAIN_MS);
          return;
        }
        if (answer.status === 404 || answer.status === 410) return settle({ state: "missing" });
        if (!answer.ok) return settle({ state: "failed" });
        const audio = await answer.blob();
        if (stop.signal.aborted) return;
        src = URL.createObjectURL(audio);
        settle({ state: "ready", src });
        const peaks = await shapeOf(audio);
        if (peaks) settle({ state: "ready", src, peaks });
      } catch {
        settle({ state: "failed" });
      }
    })();
    return () => {
      stop.abort();
      window.clearTimeout(timer);
      if (src) URL.revokeObjectURL(src);
    };
  }, [safe, remote, key]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  if (!path) return { state: "none", retry };
  if (!safe) return { state: "failed", retry };
  if (!remote) return { state: "ready", src: safe, retry };
  // While it is asked again, what was known stays: "saving" does not blink.
  if (found?.key !== key) return { state: found?.state === "saving" ? "saving" : "loading", retry };
  return { ...found, retry };
}
