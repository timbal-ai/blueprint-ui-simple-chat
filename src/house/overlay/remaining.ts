export function remaining(deadline: number, now: number) {
  const seconds = Math.ceil(Math.max(0, deadline - now) / 1000);
  if (!Number.isFinite(seconds) || !seconds) return null;
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
}
