import { PdfPageAssembly } from "@/house/files/ordered-proof";
import { AudioLines } from "@/house/icons";

const pages = [
  [
    "Coast sessions",
    "Programme overview",
    "A listening trail along the estuary.",
    "Prepared for the marina arts council.",
    "May 2026",
  ],
  [
    "Field work",
    "Recording plan and crew",
    "Two engineers will capture the tidal cycle.",
    "A hydrophone will stay at the harbour mouth.",
    "We will also interview three ferry crews.",
  ],
  [
    "Costs",
    "Equipment and licensing",
    "The hire covers six weeks of recording.",
    "Travel and sound mixing are included.",
    "The museum retains exhibition rights.",
  ],
  [
    "Delivery",
    "Installation and opening",
    "June: site checks and final recordings.",
    "July: edit the five stops on the trail.",
    "August: install speakers and open the walk.",
  ],
].map(([label, description, ...lines], i) => {
  const preview = (
    <span className="relative block aspect-3/4 rounded-lg border border-hairline bg-card p-5 text-sm">
      {!i && <AudioLines className="mb-8 size-6" />}
      <span className="block text-heading font-medium">{label}</span>
      {lines.map((line) => (
        <span key={line} className="mt-3 block text-ink-secondary">
          {line}
        </span>
      ))}
    </span>
  );
  return {
    id: label,
    label,
    description,
    lines,
    preview,
    thumbnail: (
      <span className="block aspect-3/4 rounded-lg border border-hairline bg-card p-2 text-xs">
        {!i && <AudioLines className="mb-2 size-4" />}
        <span className="block font-medium">{label}</span>
        <span className="mt-2 line-clamp-5 text-ink-secondary">{lines.join(" ")}</span>
      </span>
    ),
  };
});

/** Small sample PDF using only this fixture's ASCII headings, never arbitrary document data. */
function buildPacket(ids: string[]) {
  const titles = ids.map((id) => pages.find((page) => page.id === id)!);
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${titles.map((_, i) => `${4 + 2 * i} 0 R`).join(" ")}] /Count ${titles.length} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  titles.forEach(({ label: title, lines }, i) => {
    const content = `BT /F 24 Tf 54 720 Td (${title}) Tj /F 12 Tf 0 -32 Td (Coast proposal  /  ${i + 1}) Tj ${lines.map((line) => `0 -26 Td (${line}) Tj`).join(" ")} ET\n`;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F 3 0 R >> >> /Contents ${5 + 2 * i} 0 R >>`,
      `<< /Length ${content.length} >>\nstream\n${content}endstream`,
    );
  });
  let pdf = "%PDF-1.4\n";
  let index = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  objects.forEach((object, i) => {
    index += `${String(pdf.length).padStart(10, "0")} 00000 n \n`;
    pdf += `${i + 1} 0 obj\n${object}\nendobj\n`;
  });
  pdf += `${index}trailer\n<< /Root 1 0 R /Size ${objects.length + 1} >>\nstartxref\n${pdf.length}\n%%EOF\n`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
  link.download = "coast.pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

export default function PacketSample() {
  return <PdfPageAssembly label="Estuary arts proposal" subtitle="coast.pdf" items={pages} onSubmit={buildPacket} />;
}
