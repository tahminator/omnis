export type PgRoleManifest = {
  /**
   * Directory in tahminator/k8s-personal that holds the app's `secrets.yaml`.
   */
  directory: string;
  /**
   * `metadata.name` of the Secret, used when `secrets.yaml` has to be created.
   */
  secretName: string;
  /**
   * `metadata.namespace` of the Secret, used when `secrets.yaml` has to be created.
   */
  namespace?: string;
  /**
   * Database the app connects to, written as `POSTGRES_DATABASE`.
   */
  database: string;
};

export type PgRoleCiSecrets = {
  /**
   * Repository in REPOSITORIES whose GitHub Actions secrets receive the credentials.
   */
  repository: string;
  /**
   * Secrets are named `<prefix>_HOST`, `_PORT`, `_USERNAME` and `_PASSWORD`, so one repository can
   * hold credentials for several roles, e.g. `CAL_DATABASE` and `EML_DATABASE`.
   */
  prefix: string;
};

export type PgRoleArgs = {
  name: string;
  /**
   * Defines whether role is allowed to log in.  Roles without
   * this attribute are useful for managing database privileges, but are not users
   * in the usual sense of the word.  Default value is `false`.
   */
  login: boolean;
  connectionLimit: number;
  createDatabase?: boolean;
  createRole?: boolean;
  /**
   * Adopt a role that already exists on the server instead of creating it.
   */
  bootstrap: boolean;
  /**
   * Where CD writes the role's `POSTGRES_{HOST,PORT,DATABASE,USERNAME,PASSWORD}` once the password
   * is created or rotated.
   */
  manifests?: PgRoleManifest[];
  /**
   * Repositories that get the role's connection credentials as Actions secrets, updated whenever
   * the password is created or rotated.
   */
  ciSecrets?: PgRoleCiSecrets[];
};

export const ROLES = [
  {
    name: "grafana",
    login: true,
    connectionLimit: -1,
    createDatabase: true,
    createRole: true,
    bootstrap: false,
    manifests: [
      {
        directory: "base/infrastructure/grafana-prometheus",
        secretName: "grafana-secrets",
        namespace: "infrastructure",
        database: "grafana",
      },
    ],
  },
  {
    // owns every forthepeople app database
    name: "forthepeople-sa",
    login: true,
    connectionLimit: -1,
    bootstrap: false,
    ciSecrets: [
      { repository: "forthepeople", prefix: "PRODUCTION_MIGRATION_DATABASE" },
    ],
    manifests: (["auth", "cal", "eml", "fin", "sklcreds"] as const).map(
      (app) => ({
        directory: `base/production/${app}`,
        secretName: `${app}-production-secrets`,
        namespace: "production",
        database: app,
      }),
    ),
  },
] as const satisfies PgRoleArgs[];

export type PgRole = (typeof ROLES)[number]["name"];

/**
 * Key in the root `secrets.yaml` holding the role's password. A role without one keeps whatever
 * password it already has.
 */
export const pgRolePasswordKey = (role: string) => `PG_ROLE_${role}`;
