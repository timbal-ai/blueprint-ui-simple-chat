export function swipeDistance(delta: number, startWidth: number, endWidth: number) {
  const limit = delta > 0 ? startWidth : endWidth;
  if (!limit) return 0;
  const distance = Math.abs(delta);
  return Math.sign(delta) * (Math.min(distance, limit) + Math.min(24, Math.max(0, distance - limit) * 0.18));
}

export function swipeSide(delta: number, elapsed: number) {
  if (Math.abs(delta) < Math.min(48, Math.max(16, elapsed * 0.45))) return null;
  return delta > 0 ? "start" : "end";
}
