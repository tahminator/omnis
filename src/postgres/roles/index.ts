import * as pg from "@pulumi/postgresql";

import { provider } from "@/postgres/provider";
import { type PgRole, type PgRoleArgs, ROLES } from "@/postgres/roles/inputs";

export const pgRolesMap = Object.fromEntries(
  ROLES.map((role: PgRoleArgs) => [
    role.name,
    new pg.Role(
      `pg-role-${role.name}`,
      {
        name: role.name,
        password: role.password,
        login: role.login,
        connectionLimit: role.connectionLimit,
        createDatabase: role.createDatabase,
        createRole: role.createRole,
      },
      {
        provider,
        import: role.bootstrap ? role.name : undefined,
        protect: role.bootstrap,
      },
    ),
  ]),
) as Record<PgRole, pg.Role>;
