function snap(value: number, origin: number, step: number) {
  const ticks = Math.round((value - origin) / step);
  const [coefficient, exponent] = String(step).split("e");
  const digits = (coefficient.split(".")[1]?.length ?? 0) - Number(exponent ?? 0);
  const scale = 10 ** Math.min(14, Math.max(0, digits));
  return Math.round((origin + ticks * step) * scale) / scale;
}

/** The value of a running clock can be between ticks. Only round a value
 * requested by the person, never the position supplied by the caller. */
export function sliderScale(values: readonly number[], min: number, max: number, step: number) {
  const low = Number.isFinite(min) ? min : 0;
  const high = Number.isFinite(max) ? Math.max(low, max) : low;
  const tick = Number.isFinite(step) && step > 0 ? step : 1;
  const clamp = (n: number) => Number.isFinite(n) ? Math.max(low, Math.min(n, high)) : low;
  const points = values.length > 1
    ? [clamp(values[0]), clamp(values[1])].sort((a, b) => a - b)
    : [clamp(values[0])];
  const limits = (i: number) => ({ min: points[i - 1] ?? low, max: points[i + 1] ?? high });
  const position = (value: number) => high > low ? `${100 * ((value - low) / (high - low))}%` : "0%";
  const read = (fraction: number) => low + (high - low) * Math.min(1, Math.max(0, fraction));

  function closest(target: number) {
    if (points.length === 1) return 0;
    return target > (points[0] + points[1]) / 2 ? 1 : 0;
  }

  function update(i: number, target: number) {
    const bounds = limits(i);
    const snapped = target <= low || target >= high ? target : snap(target, low, tick);
    const next = Math.max(bounds.min, Math.min(bounds.max, snapped));
    if (!Number.isFinite(next) || points[i] === next) return;
    return points.map((n, index) => i === index ? next : n);
  }

  function destination(i: number, key: string, shift: boolean) {
    const delta = tick * (shift ? 10 : 1);
    switch (key) {
      case "ArrowLeft": case "ArrowDown": return points[i] - delta;
      case "ArrowRight": case "ArrowUp": return points[i] + delta;
      case "PageDown": return points[i] - 10 * tick;
      case "PageUp": return points[i] + 10 * tick;
      case "Home": return low;
      case "End": return high;
    }
  }

  return { points, position, read, closest, update, destination, limits };
}
