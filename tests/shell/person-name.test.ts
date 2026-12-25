import { expect, test } from "bun:test";

import { personName } from "@/lib/person-name";
import { initials } from "@/shell/scope-menu-items";

test("a session with no name goes by its email, and one with neither has no name", () => {
  expect(personName({ user_name: "Marta Puig", user_email: "marta@example.com" })).toBe("Marta Puig");
  expect(personName({ user_name: null, user_email: "marta@example.com" })).toBe("marta@example.com");
  for (const nobody of [undefined, null, {}, { user_name: null, user_email: null }, { user_name: " ", user_email: "" }]) expect(personName(nobody)).toBe("");
});

test("no name gives no initials, and never throws", () => {
  expect(initials("North · Retail")).toBe("NR");
  for (const none of [undefined, null, "", "  "]) expect(initials(none)).toBe("");
});
