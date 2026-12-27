import { expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { config } from "@/app/config";
import { formatTime, TimeInput } from "@/stacks/ui/time-input";

test("the clock is the app language's, unless the screen names one", () => {
  const twelve = config.locale === "en";
  expect(render(<TimeInput label="Opens" value="16:30" />).includes(">PM<")).toBe(twelve);
  expect(formatTime(990)).toBe(twelve ? "4:30 PM" : "16:30");
  expect(render(<TimeInput label="Opens" value="16:30" hourCycle={12} />)).toContain(">PM<");
  expect(render(<TimeInput label="Opens" value="16:30" hourCycle={24} />)).not.toContain(">PM<");
});
