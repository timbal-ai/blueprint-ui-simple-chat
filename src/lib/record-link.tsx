import { Link, type LinkProps } from "react-router-dom";

import { useRecordClick } from "./list-return";

/** A normal internal link. Only a same-tab activation into a child route needs a return position. */
export function RecordLink(props: Pick<LinkProps, "to" | "className" | "children" | "aria-current" | "aria-label">) {
  const open = useRecordClick();
  return <Link {...props} onClick={open} />;
}
