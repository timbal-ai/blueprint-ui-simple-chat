import { useId } from "react";

/** Original, local catalogue artwork. */
export function StudioPrint({ variant = 0 }: { variant?: number }) {
  const id = useId();
  return <svg viewBox="0 0 240 240" className="size-full bg-fill" aria-hidden>
    <defs>
      <linearGradient id={id} x2="1" y2="1">
        <stop stopColor="var(--ink)" stopOpacity=".06" />
        <stop offset="1" stopColor="var(--ink)" stopOpacity=".2" />
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill={`url(#${id})`} />
    <g transform={`rotate(${variant === 1 ? 6 : -5} 120 120)`}>
      <path d="M62 40h130v174H62z" fill="var(--ink)" opacity=".1" />
      <path d="M55 32h130v174H55z" fill="var(--card)" stroke="var(--ink)" strokeWidth="3" />
      <g transform={`rotate(${variant * 90} 120 118)`}>
        <circle cx="120" cy="118" r="48" fill="var(--ink)" />
        <circle cx="137" cy="102" r="20" fill="var(--card)" />
        {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M67 ${120 + i * 4}q28 -25 54 0t54 0`} fill="none" stroke="var(--card)" strokeWidth="2" />)}
      </g>
    </g>
  </svg>;
}
