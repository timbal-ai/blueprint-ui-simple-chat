import { expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";

import { PageBody, PageFill } from "@/shell/page-body";

test("both scrolling modes move the title and measure children inside a centred column", () => {
  for (const Frame of [PageBody, PageFill]) {
    for (const width of ["form", "reading", "column"] as const) {
      const html = render(<MemoryRouter><Frame width={width}>Content</Frame></MemoryRouter>);
      expect(html).toContain(`data-width="${width}"`);
      expect(html).toContain("@container/page");
      expect(html).toContain('data-slot="page-title"');
    }
  }
});

test("full and edge-to-edge surfaces leave the title and width to the shell", () => {
  for (const frame of [<PageBody width="full">Content</PageBody>, <PageFill width="full">Content</PageFill>, <PageFill bleed>Content</PageFill>]) {
    const html = render(frame);
    expect(html).toContain('data-width="full"');
    expect(html).not.toContain('data-slot="page-title"');
    expect(html).not.toContain("@container/page");
  }
});

test("a wide page keeps its name in the bar and measures its cards inside its own cap", () => {
  for (const Frame of [PageBody, PageFill]) {
    const html = render(<Frame width="wide">Content</Frame>);
    expect(html).toContain('data-width="wide"');
    expect(html).toContain("@container/page");
    expect(html).not.toContain('data-slot="page-title"');
  }
});
