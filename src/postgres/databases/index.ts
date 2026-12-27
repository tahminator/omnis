import * as pg from "@pulumi/postgresql";

import { DATABASES } from "@/postgres/databases/inputs";
import { provider } from "@/postgres/provider";
import { pgRolesMap } from "@/postgres/roles";

export const pgDatabasesMap = Object.fromEntries(
  Object.entries(DATABASES).map(([databaseName, databaseConfig]) => [
    databaseName,
    new pg.Database(
      `pg-db-${databaseName}`,
      {
        name: databaseName,
        owner:
          databaseConfig.owner === "postgres" ?
            "postgres"
          : pgRolesMap[databaseConfig.owner].name,
        alterObjectOwnership: databaseConfig.bootstrap ? undefined : true,
        connectionLimit: databaseConfig.connectionLimit,
      },
      {
        provider,
        import: databaseConfig.bootstrap ? databaseName : undefined,
        protect: databaseConfig.bootstrap,
      },
    ),
  ]),
);
