import { useState } from "react";
import { OrderedProof } from "@/house/files/ordered-proof";

const frames = [
  "Inlet at low tide",
  "Morning haze",
  "Outer breakwater",
  "North shore",
  "Offshore wind",
  "Dusk at the pier",
  "Last ferry",
  "After the storm",
].map((label, i) => ({
  id: label,
  label,
  thumbnail: (
    <svg viewBox="0 0 150 156" aria-hidden className="size-full text-ink">
      <defs>
        <linearGradient id={`tide${i}`} x2="0" y2="1">
          <stop stopColor="var(--brand)" stopOpacity={0.12 + i * 0.07} />
          <stop offset="1" stopColor="var(--card)" />
        </linearGradient>
      </defs>
      <rect width="150" height="156" fill={`url(#tide${i})`} />
      <circle cx={27 + ((i * 43) % 96)} cy={28 + Math.abs(Math.cos(i)) * 40} r={10 + i} fill="var(--card)" />
      {[0, 1, 2].map((j) => (
        <path
          key={j}
          fill="currentColor"
          opacity={0.17 + j * 0.19}
          d={`M0 ${85 + j * 18} Q${12 + i * 17} ${i % 2 ? 28 + j * 40 : 95 - j * 12} 85 ${62 + j * 28} T150 ${87 - j * 13} V156 H0 Z`}
        />
      ))}
      <path d={`M0 ${110 + i * 4} Q70 102 150 ${143 - i * 7} V156 H0 Z`} fill="currentColor" opacity=".8" />
    </svg>
  ),
}));

export default function ProofSample() {
  const [photos, setPhotos] = useState<string[]>([]);
  return (
    <div className="w-full space-y-3">
      <OrderedProof
        label="Estuary studies · Reel 08"
        subtitle="Choose three images for the harbour festival programme"
        items={frames}
        pick={3}
        send
        onSubmit={setPhotos}
      />
      {!!photos.length && <p role="status">Festival selection · {photos.join(" / ")}</p>}
    </div>
  );
}
