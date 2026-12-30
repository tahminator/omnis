import type { PgRole } from "@/postgres/roles/inputs";

type DatabaseName = string;

type PgDatabase = {
  connectionLimit: number;
  /**
   * `postgres` is the superuser the provider connects as. Once imported, changing
   * the owner also reassigns every object inside the database to the new owner,
   * except away from `postgres`, which needs a manual transfer first (see README).
   */
  owner: "postgres" | PgRole;
  /**
   * Adopt a database that already exists on the server instead of creating it.
   * Flip to `false` after the import lands so owner changes also reassign the
   * objects inside the database.
   */
  bootstrap: boolean;
};

export const DATABASES = {
  cal: { connectionLimit: -1, owner: "forthepeople-sa", bootstrap: false },
  eml: { connectionLimit: -1, owner: "forthepeople-sa", bootstrap: false },
  fin: { connectionLimit: -1, owner: "forthepeople-sa", bootstrap: false },
  "go-example": { connectionLimit: -1, owner: "postgres", bootstrap: false },
  grafana: { connectionLimit: -1, owner: "grafana", bootstrap: false },
  immich: { connectionLimit: -1, owner: "postgres", bootstrap: false },
  "instalock-server": {
    connectionLimit: -1,
    owner: "postgres",
    bootstrap: false,
  },
  "instalock-server-staging": {
    connectionLimit: -1,
    owner: "postgres",
    bootstrap: false,
  },
  ntfy: { connectionLimit: -1, owner: "postgres", bootstrap: false },
  seerr: { connectionLimit: -1, owner: "postgres", bootstrap: false },
  sklcreds: {
    connectionLimit: -1,
    owner: "forthepeople-sa",
    bootstrap: false,
  },
  spot: { connectionLimit: -1, owner: "forthepeople-sa", bootstrap: false },
  "springboot-demo": {
    connectionLimit: -1,
    owner: "postgres",
    bootstrap: false,
  },
  vaultwarden: { connectionLimit: -1, owner: "postgres", bootstrap: false },
} as const satisfies Record<DatabaseName, PgDatabase>;
