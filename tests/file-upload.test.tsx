import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { FileUpload } from "@/house/controls/file-upload";
import { uploadError, uploadExtension, uploadSize } from "@/house/controls/file-upload-model";
import { num } from "@/house/format";
import { words } from "@/house/locale";

const pdf = new File(["1234"], "invoice.PDF", { type: "application/pdf" });

describe("file upload", () => {
  test("extension, MIME and wildcard matching, including case and whitespace", () => {
    expect(uploadError(pdf, " image/png, .pdf ")).toBeUndefined();
    expect(uploadError(pdf, "application/pdf")).toBeUndefined();
    expect(uploadError(pdf, "application/*")).toBeUndefined();
    expect(uploadError(pdf, "image/*")).toBe(words.inputs.notAllowed);
    expect(uploadError(new File([""], "bill.pdf.exe"), ".pdf")).toBe(words.inputs.notAllowed);
    expect(uploadExtension(pdf)).toBe("PDF");
  });

  test("the limit includes its end; a type failure has priority", () => {
    expect(uploadError(pdf, ".pdf", 4)).toBeUndefined();
    expect(uploadError(pdf, ".pdf", 3)).toBe(words.inputs.tooLarge("3 B"));
    expect(uploadError(pdf, "image/*", 3)).toBe(words.inputs.notAllowed);
    expect(uploadSize(12_400)).toBe("12 KB");
    expect(uploadSize(1024 ** 2)).toBe(`1${num(1.1, 1)[1]}0 MB`);
  });

  test("the hidden chooser receives the constraints; mounting never sends files", () => {
    let called = false;
    const html = renderToStaticMarkup(<FileUpload title="Invoices" multiple={false} disabled accept=".pdf"
      upload={async () => { called = true; }} />);
    expect(html).toContain("Invoices");
    expect(html).toContain('accept=".pdf"');
    expect(html).toContain("disabled");
    expect(html).not.toContain("multiple");
    expect(called).toBe(false);
  });
});
