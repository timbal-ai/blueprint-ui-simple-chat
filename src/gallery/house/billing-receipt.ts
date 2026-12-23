import type { BillingInvoice } from "@/house/money/billing-history";
import { total } from "@/house/money/ledger";
// Plain ASCII sample receipt. Product downloads belong to the billing provider.
export function receipt(r: BillingInvoice) {
  const lines = [
    r.id,
    r.date,
    r.period,
    ...r.lines.map((x) => `${x.label}: EUR ${(x.amount / 100).toFixed(2)}`),
    `VAT: EUR ${(r.tax / 100).toFixed(2)}`,
    `Total: EUR ${((total(r.lines) + r.tax) / 100).toFixed(2)}`,
  ];
  const body = `BT /F1 14 Tf 48 760 Td 22 TL ${lines.map((x) => `(${x.replace(/[^a-z0-9 .:-]/gi, " ")}) Tj T*`).join(" ")} ET`;
  let pdf = "%PDF-1.4\n";
  const offsets = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${body.length} >>\nstream\n${body}\nendstream`,
  ].map((obj, i) => {
    const pos = pdf.length;
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
    return String(pos).padStart(10, "0") + " 00000 n \n";
  });
  pdf += `xref\n0 6\n0000000000 65535 f \n${offsets.join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${pdf.length}\n%%EOF`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
  a.download = r.id + ".pdf";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
