import {
  type PgRoleArgs,
  pgRolePasswordKey,
  ROLES,
} from "../../../../../src/postgres/roles/inputs";

export { pgRolePasswordKey };

export const PG_ROLES: readonly PgRoleArgs[] = ROLES;

export function findLoginRole(
  name: string,
  roles: readonly PgRoleArgs[] = PG_ROLES,
): PgRoleArgs {
  const role = roles.find((r) => r.name === name);
  if (!role) {
    throw new Error(
      `Unknown Postgres role "${name}". Known roles: ${roles.map((r) => r.name).join(", ")}`,
    );
  }
  if (!role.login) {
    throw new Error(
      `Postgres role "${name}" cannot log in, so it has no password.`,
    );
  }
  return role;
}

/**
 * Login roles from `names` that do not have a password in `secrets` yet.
 */
export function rolesMissingPasswords(
  names: readonly string[],
  secrets: Record<string, string>,
  roles: readonly PgRoleArgs[] = PG_ROLES,
): string[] {
  return names.filter(
    (name) =>
      roles.some((r) => r.name === name && r.login) &&
      secrets[pgRolePasswordKey(name)] === undefined,
  );
}
