export type PgRoleArgs = {
  name: string;
  /**
   * Leave `undefined` to keep the role's existing password unmanaged.
   */
  password?: string;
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
};

export const ROLES = [
  {
    name: "grafana",
    login: true,
    connectionLimit: -1,
    createDatabase: true,
    createRole: true,
    bootstrap: false,
  },
] as const satisfies PgRoleArgs[];

export type PgRole = (typeof ROLES)[number]["name"];
