import type { PgRole } from "@/postgres/roles/inputs";

type DatabaseName = string;

type PgDatabase = {
  connectionLimit: number;
  /**
   * `postgres` is the superuser the provider connects as. Once imported, changing
   * the owner also reassigns every object inside the database to the new owner.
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
  cal: { connectionLimit: -1, owner: "postgres", bootstrap: true },
  eml: { connectionLimit: -1, owner: "postgres", bootstrap: true },
  fin: { connectionLimit: -1, owner: "postgres", bootstrap: true },
  "go-example": { connectionLimit: -1, owner: "postgres", bootstrap: true },
  grafana: { connectionLimit: -1, owner: "grafana", bootstrap: true },
  immich: { connectionLimit: -1, owner: "postgres", bootstrap: true },
  "instalock-server": {
    connectionLimit: -1,
    owner: "postgres",
    bootstrap: true,
  },
  "instalock-server-staging": {
    connectionLimit: -1,
    owner: "postgres",
    bootstrap: true,
  },
  ntfy: { connectionLimit: -1, owner: "postgres", bootstrap: true },
  seerr: { connectionLimit: -1, owner: "postgres", bootstrap: true },
  "springboot-demo": {
    connectionLimit: -1,
    owner: "postgres",
    bootstrap: true,
  },
  vaultwarden: { connectionLimit: -1, owner: "postgres", bootstrap: true },
} as const satisfies Record<DatabaseName, PgDatabase>;
