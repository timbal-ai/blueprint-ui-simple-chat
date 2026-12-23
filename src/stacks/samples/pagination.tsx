import { useState } from "react";

import { Pagination } from "@/stacks/ui/pagination";

export default function PaginationSample() {
  // The page is 1-based.
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(20);
  return (
    <Pagination
      total={312}
      page={page}
      onPageChange={setPage}
      pageSize={pageSize}
      onPageSizeChange={setPageSize}
      itemLabel="invoices"
      aria-label="Invoice pages"
    />
  );
}
