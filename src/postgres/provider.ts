import * as pg from "@pulumi/postgresql";

import { env } from "@/env";

export const provider = new pg.Provider("pg", {
  database: "postgres",
  host: env.postgres.host,
  port: env.postgres.port,
  username: env.postgres.username,
  password: env.postgres.password,
  superuser: true,
});
