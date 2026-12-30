import type { LiveKitVoiceOptions, LiveKitVoiceSession as Session } from "@timbal-ai/timbal-sdk/voice/livekit";

/** A call in turns, said over and over: enough to see every face of a call while moving about the product. */
const SCRIPT = [
  { asks: "Which jobs are still waiting for a part?", says: "Three are waiting. The oldest is the cold room at Harbour Street, eight days now, for a door seal that arrives on Thursday." },
  { asks: "And who has room that day?", says: "Marta has a free morning on Thursday, and she already knows the site. The visit takes about two hours." },
];

const pause = (ms: number, signal: AbortSignal) =>
  new Promise<void>((done, stop) => {
    const timer = window.setTimeout(done, ms);
    signal.addEventListener("abort", () => (window.clearTimeout(timer), stop(signal.reason)), { once: true });
  });

/**
 * The voice session of the showcase (`vite.config.ts` puts it in the SDK's
 * place there, and only there): no microphone, no sound and no server. It
 * answers the same callbacks as the SDK's `LiveKitVoiceSession`, so the hook,
 * the bar and the pill are the real ones.
 */
export class LiveKitVoiceSession implements Pick<Session, "status" | "mode" | "muted" | "audioBlocked" | "inputVolume" | "outputVolume" | "setMuted" | "resumeAudio" | "end"> {
  status: Session["status"] = "connecting";
  mode: Session["mode"] = "listening";
  muted = false;
  audioBlocked = false;
  private readonly stop = new AbortController();
  private readonly options: LiveKitVoiceOptions;

  private constructor(options: LiveKitVoiceOptions) {
    this.options = options;
    options.signal?.addEventListener("abort", () => this.end(), { once: true });
  }

  static async start(options: LiveKitVoiceOptions): Promise<LiveKitVoiceSession> {
    const session = new LiveKitVoiceSession(options);
    session.turn("connecting");
    await pause(700, session.stop.signal);
    session.turn("initializing");
    await pause(900, session.stop.signal);
    session.turn("ready");
    void session.talk().catch(() => undefined);
    return session;
  }

  private turn(status: Session["status"]) {
    this.status = status;
    this.options.onStatus?.(status);
  }

  private take(mode: Session["mode"]) {
    this.mode = mode;
    this.options.onMode?.(mode);
  }

  private async talk() {
    const { signal } = this.stop;
    for (let round = 0; ; round += 1) {
      const { asks, says } = SCRIPT[round % SCRIPT.length];
      this.take("listening");
      await pause(1800, signal);
      const heard = asks.split(" ");
      for (let count = 1; count <= heard.length; count += 1) {
        // Muted, nothing the person says gets through.
        while (this.muted) await pause(200, signal);
        this.options.onUserTranscript?.({ text: heard.slice(0, count).join(" "), final: count === heard.length, replace: false });
        await pause(210, signal);
      }
      this.take("thinking");
      await pause(1300, signal);
      this.take("speaking");
      const words = says.split(" ");
      for (const [index, word] of words.entries()) {
        this.options.onAgentText?.({ delta: index ? ` ${word}` : word });
        await pause(230, signal);
      }
      // The end of a turn comes on its own and brings its run, as the SDK's does.
      this.options.onAgentText?.({ done: true, text: says, runId: `call-${round + 1}` });
    }
  }

  private wave(speaking: boolean) {
    if (this.stop.signal.aborted || !speaking) return 0;
    const now = performance.now();
    return 0.2 + 0.14 * Math.sin(now / 170) + 0.1 * Math.sin(now / 61);
  }

  get inputVolume() {
    return this.muted ? 0 : this.wave(this.mode === "listening");
  }

  get outputVolume() {
    return this.wave(this.mode === "speaking");
  }

  async setMuted(muted: boolean) {
    this.muted = muted;
  }

  async resumeAudio() {
    this.audioBlocked = false;
  }

  end() {
    this.stop.abort();
  }
}
