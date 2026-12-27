import { expect, test } from "bun:test";

import type { PgRoleArgs } from "../../../../../src/postgres/roles/inputs";

import {
  findLoginRole,
  PG_ROLES,
  pgRolePasswordKey,
  rolesMissingPasswords,
} from "./roles";

const roles: PgRoleArgs[] = [
  { name: "app", login: true, connectionLimit: 1, bootstrap: false },
  { name: "group", login: false, connectionLimit: 1, bootstrap: false },
];

test("findLoginRole rejects unknown and non-login roles", () => {
  expect(findLoginRole("app", roles).name).toBe("app");
  expect(() => findLoginRole("missing", roles)).toThrow(
    /Unknown Postgres role/,
  );
  expect(() => findLoginRole("group", roles)).toThrow(/cannot log in/);
});

test("rolesMissingPasswords skips roles that already have a password or cannot log in", () => {
  expect(rolesMissingPasswords(["app", "group", "unknown"], {}, roles)).toEqual(
    ["app"],
  );
  expect(
    rolesMissingPasswords(["app"], { [pgRolePasswordKey("app")]: "x" }, roles),
  ).toEqual([]);
});

test("pgRolePasswordKey follows the PG_ROLE_<role> convention", () => {
  expect(pgRolePasswordKey("cal-app")).toBe("PG_ROLE_cal-app");
});

test("every role manifest targets its own secrets file", () => {
  const directories = PG_ROLES.flatMap((r) =>
    (r.manifests ?? []).map(({ directory }) => directory),
  );

  expect(new Set(directories).size).toBe(directories.length);
  for (const directory of directories) {
    expect(directory).toMatch(/^base\/[a-z0-9-]+\/[a-z0-9-]+$/);
  }
});

test("every role manifest uses a valid Kubernetes object name", () => {
  for (const { manifests = [] } of PG_ROLES) {
    for (const { secretName } of manifests) {
      expect(secretName).toMatch(/^[a-z0-9]([-a-z0-9]*[a-z0-9])?$/);
    }
  }
});

test("every role CI secret prefix is valid and targets its own secret names", () => {
  const targets = PG_ROLES.flatMap((r) =>
    (r.ciSecrets ?? []).map(({ repository, prefix }) => {
      expect(prefix).toMatch(/^[A-Z][A-Z0-9_]*$/);
      expect(prefix.startsWith("GITHUB_")).toBe(false);
      return `${repository}/${prefix}`;
    }),
  );

  expect(new Set(targets).size).toBe(targets.length);
});
