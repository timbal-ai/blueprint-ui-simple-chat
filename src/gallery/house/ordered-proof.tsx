import { useState } from "react";
import { OrderedProof } from "@/house/files/ordered-proof";

const frames = ["Inlet","Haze","Breakwater","Dunes","Offshore","Sundown"].map((label,i) => ({
  id:label, label,
  thumbnail: <svg viewBox="0 0 160 90" aria-hidden className="size-full">
    <rect width="160" height="90" fill="currentColor" opacity={.07 + i*.04} />
    <circle cx={26+i*22} cy={42-Math.sin(i*.64)*24} r={10+i} fill="var(--card)" />
    <path d={`M0 62 L${22+i*15} ${24+i*4} L160 68 V90 H0 Z`} fill="currentColor" opacity=".55" />
    <path d={`M0 84 Q${90-i*9} 54 160 ${40+i*9} V90 H0 Z`} fill="currentColor" />
  </svg>,
}));
const pages = ["Cover","Brief","Budget","Schedule"].map((label,i) => ({
  id:label, label,
  thumbnail: <svg viewBox="0 0 64 48" className="size-full" aria-hidden>
    <rect x="16" y="3" width="32" height="42" rx="1" fill="var(--card)" stroke="var(--hairline)" />
    <rect x="20" y="9" width="16" height={i ? 3 : 12} fill="var(--brand)" />
    {Array.from({length:i ? 3+i : 1},(_,j) => <rect key={j} x="20" y={(i ? 17 : 26)+4*j} width={j%2 ? 18 : 24} height="1.5" fill="currentColor" />)}
  </svg>,
}));

/** Small sample PDF using only this fixture's ASCII headings, never arbitrary document data. */
function buildPacket(ids: string[]) {
  const titles = ids.map(id => pages.find(page => page.id === id)!.label);
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${titles.map((_,i) => `${4+2*i} 0 R`).join(" ")}] /Count ${titles.length} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  titles.forEach((title,i) => {
    const content = `BT /F 24 Tf 54 720 Td (${title}) Tj /F 12 Tf 0 -32 Td (Coast proposal  /  ${i+1}) Tj ET\n`;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F 3 0 R >> >> /Contents ${5+2*i} 0 R >>`,
      `<< /Length ${content.length} >>\nstream\n${content}endstream`,
    );
  });
  let pdf = "%PDF-1.4\n";
  let index = `xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
  objects.forEach((object,i) => {
    index += `${String(pdf.length).padStart(10,"0")} 00000 n \n`;
    pdf += `${i+1} 0 obj\n${object}\nendobj\n`;
  });
  pdf += `${index}trailer\n<< /Root 1 0 R /Size ${objects.length+1} >>\nstartxref\n${pdf.length}\n%%EOF\n`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([pdf],{type:"application/pdf"}));
  link.download = "coast.pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),30000);
}

export default function ProofSample() {
  const [photos,setPhotos] = useState<string[]>([]);
  return <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
    <OrderedProof label="Coast · Contact sheet" items={frames} pick={3} onSubmit={setPhotos} />
    {!!photos.length && <p>Client selection · {photos.join(" / ")}</p>}
    <OrderedProof label="Proposal · Page order" items={pages} onSubmit={buildPacket} />
  </div>;
}
