import { expect, test } from "bun:test";

import { changedRolePasswords } from "./diff";

const roles = [
  { name: "new" },
  { name: "rotated" },
  { name: "same" },
  { name: "removed" },
  { name: "never" },
];

test("changedRolePasswords returns created and rotated passwords only", () => {
  expect(
    changedRolePasswords(
      {
        PG_ROLE_rotated: "old",
        PG_ROLE_same: "same",
        PG_ROLE_removed: "gone",
        OTHER: "a",
      },
      {
        PG_ROLE_new: "fresh",
        PG_ROLE_rotated: "new",
        PG_ROLE_same: "same",
        OTHER: "b",
      },
      roles,
    ),
  ).toEqual(["new", "rotated"]);
});
