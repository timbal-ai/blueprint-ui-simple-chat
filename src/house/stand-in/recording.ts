import { saidUntil, type Said } from "@/house/conversation/talk-lanes";

const RATE = 8000;
const HEAD = 44;

/** The same number for the same input, 0 to 1: a stand-in recording is the same one every time it is read. */
const scatter = (n: number) => {
  const wave = Math.sin(n * 127.1) * 43758.5453;
  return wave - Math.floor(wave);
};

/**
 * The recording of a call nobody made: a hum a speaker, low for the first and higher for the next, that rises and falls
 * by syllables where each line is said. Enough to listen, seek and see the voices before the API keeps real ones:
 *
 *   route("GET", "/api/calls/:id/recording", ({ params }) => recording(linesOf(params.id), 84))
 */
export function recording(lines: readonly Said[], seconds: number): Response {
  return new Response(spokenWav(lines, seconds), { headers: { "Content-Type": "audio/wav" } });
}

export function spokenWav(lines: readonly Said[], seconds: number): ArrayBuffer {
  const count = Math.floor(seconds * RATE);
  const view = new DataView(new ArrayBuffer(HEAD + count * 2));
  const text = (at: number, word: string) => [...word].forEach((letter, index) => view.setUint8(at + index, letter.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + count * 2, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, count * 2, true);
  const speakers = [...new Set(lines.map((line) => line.speaker))];
  lines.forEach((line, index) => {
    const pitch = 118 + 74 * (speakers.indexOf(line.speaker) % 3);
    const until = Math.min(count, saidUntil(lines, index, seconds) * RATE);
    for (let i = Math.floor(line.seconds * RATE); i < until; i++) {
      const at = i / RATE - line.seconds;
      const syllable = Math.floor(at * 4.6);
      // One syllable in six is a breath.
      const loud = scatter(syllable + index * 31) < 0.16 ? 0.02 : 0.3 + 0.7 * scatter(syllable * 1.7 + index);
      const shape = Math.sin(Math.PI * ((at * 4.6) % 1)) ** 0.6;
      const tone = Math.sin(2 * Math.PI * pitch * at) + 0.4 * Math.sin(4 * Math.PI * pitch * at);
      view.setInt16(HEAD + i * 2, tone * loud * shape * 5200, true);
    }
  });
  return view.buffer as ArrayBuffer;
}
