import { PG_ROLES, pgRolePasswordKey } from "./roles";

/**
 * Roles whose password in `next` is new or differs from `previous`. Removed passwords are ignored.
 */
export function changedRolePasswords(
  previous: Record<string, string>,
  next: Record<string, string>,
  roles: readonly { name: string }[] = PG_ROLES,
): string[] {
  return roles
    .map(({ name }) => name)
    .filter((name) => {
      const key = pgRolePasswordKey(name);
      return next[key] !== undefined && next[key] !== previous[key];
    });
}
