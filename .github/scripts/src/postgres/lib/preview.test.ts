import { expect, test } from "bun:test";

import { createdRoleNames } from "./preview";

const role = "postgresql:index/role:Role";

test("createdRoleNames only returns roles the preview creates", () => {
  expect(
    createdRoleNames({
      steps: [
        { op: "create", newState: { type: role, inputs: { name: "cal-app" } } },
        { op: "same", newState: { type: role, inputs: { name: "grafana" } } },
        { op: "update", newState: { type: role, inputs: { name: "fin-app" } } },
        {
          op: "replace",
          newState: { type: role, inputs: { name: "eml-app" } },
        },
        {
          op: "create",
          newState: {
            type: "postgresql:index/database:Database",
            inputs: { name: "cal" },
          },
        },
        { op: "delete" },
        { op: "create", newState: { type: role, inputs: { name: "ro" } } },
      ],
    }),
  ).toEqual(["cal-app", "ro"]);
});

test("createdRoleNames handles a preview without steps", () => {
  expect(createdRoleNames({})).toEqual([]);
});
