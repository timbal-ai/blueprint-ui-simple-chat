import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";

import { PageState } from "@/house/layout/page-state";
import { RecordState } from "@/house/record/record-page";
import { ApiError } from "@/lib/api/request";

const rest = { isLoading: false, refresh: () => {} };

test("a missing record and an empty list keep their way out as a real link", () => {
  const missing = renderToStaticMarkup(
    <MemoryRouter>
      <RecordState query={{ ...rest, data: undefined, error: new ApiError(404, "Not found") }} missing={{ title: "Gone", action: { label: "Back", href: "/fleet?view=out" } }}>{() => null}</RecordState>
    </MemoryRouter>,
  );
  expect(missing).toContain('href="/fleet?view=out"');
  const empty = renderToStaticMarkup(
    <MemoryRouter>
      <PageState query={{ ...rest, data: [], error: undefined }} empty={{ title: "None", action: { label: "New", href: "/fleet/new" } }} isEmpty={() => true}>{() => null}</PageState>
    </MemoryRouter>,
  );
  expect(empty).toContain('href="/fleet/new"');
});
