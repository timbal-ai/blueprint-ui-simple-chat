import { useCallback, useEffect, useRef } from "react";

export interface Recorder {
  /** False on refusal; null if cancelled while the permission prompt was open. */
  start: () => Promise<boolean | null>;
  /** Stops and hands over what was recorded; `null` when nothing was. The microphone is released. */
  stop: () => Promise<Blob | null>;
  /** Stops and throws the recording away. */
  cancel: () => void;
}

/** The browser's `MediaRecorder` on the microphone, one recording at a time, released on unmount. */
export function useRecorder(): Recorder {
  const active = useRef<{ recorder: MediaRecorder; chunks: Blob[]; stream: MediaStream } | null>(null);
  const attempt = useRef(0);

  const release = useCallback(() => {
    active.current?.stream.getTracks().forEach((track) => track.stop());
    active.current = null;
  }, []);

  const start = useCallback(async () => {
    if (active.current) return true;
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) return false;
    const request = ++attempt.current;
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (attempt.current !== request) {
        stream.getTracks().forEach((track) => track.stop());
        return null;
      }
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.start();
      active.current = { recorder, chunks, stream };
      return true;
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      return attempt.current === request ? false : null;
    }
  }, []);

  const stop = useCallback(() => {
    const current = active.current;
    if (!current) return Promise.resolve(null);
    return new Promise<Blob | null>((resolve) => {
      current.recorder.onstop = () => {
        release();
        resolve(current.chunks.length ? new Blob(current.chunks, { type: current.recorder.mimeType }) : null);
      };
      current.recorder.stop();
    });
  }, [release]);

  const cancel = useCallback(() => {
    attempt.current++;
    const current = active.current;
    if (!current) return;
    current.recorder.onstop = null;
    if (current.recorder.state !== "inactive") current.recorder.stop();
    release();
  }, [release]);

  useEffect(() => cancel, [cancel]);

  return { start, stop, cancel };
}
