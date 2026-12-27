import { expect, test } from "bun:test";

import { sopsPgpFingerprints } from "./keys";

test("sopsPgpFingerprints collects every rule's recipients once", () => {
  expect(
    sopsPgpFingerprints(`
creation_rules:
  - path_regex: .*\\.yaml
    pgp: "311a18b6, 8152B0C0"
  - path_regex: other
    pgp: >-
      8152B0C0,
      AAAA1111
  - path_regex: age-only
    age: age1xyz
`),
  ).toEqual(["311A18B6", "8152B0C0", "AAAA1111"]);
});
