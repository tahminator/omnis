import * as pg from "@pulumi/postgresql";

import { env } from "@/env";
import { provider } from "@/postgres/provider";
import { type PgRole, type PgRoleArgs, ROLES } from "@/postgres/roles/inputs";

export const pgRolesMap = Object.fromEntries(
  ROLES.map((role: PgRoleArgs) => [
    role.name,
    new pg.Role(
      `pg-role-${role.name}`,
      {
        name: role.name,
        password: env.postgres.rolePassword(role.name),
        login: role.login,
        connectionLimit: role.connectionLimit,
        createDatabase: role.createDatabase,
        createRole: role.createRole,
      },
      {
        provider,
        import: role.bootstrap ? role.name : undefined,
      },
    ),
  ]),
) as Record<PgRole, pg.Role>;
