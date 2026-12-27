import * as github from "@pulumi/github";

import { env } from "@/env";
import { GITHUB_OWNER } from "@/github/inputs";
import { provider } from "@/github/provider";
import { githubRepositories } from "@/github/repositories";
import {
  type GithubRepositoryName,
  REPOSITORIES,
} from "@/github/repositories/inputs";
import {
  getRepositoryActionsSecretResourceName,
  repositoryActionsSecretValues,
} from "@/github/repositories/secrets";
import { sharedSecrets } from "@/github/repositories/secrets/all";
import { type PgRoleArgs, ROLES } from "@/postgres/roles/inputs";

const SECRET_PREFIX = /^[A-Z][A-Z0-9_]*$/;

const isRepositoryName = (name: string): name is GithubRepositoryName =>
  name in REPOSITORIES;

const connectionSecrets = (role: PgRoleArgs, password: string) => ({
  HOST: env.postgres.host,
  PORT: String(env.postgres.port),
  USERNAME: role.name,
  PASSWORD: password,
});

/**
 * Publishes each login role's connection credentials as `<prefix>_{HOST,PORT,USERNAME,PASSWORD}`
 * Actions secrets on the repositories listed in its `ciSecrets`. Roles without a password in
 * `secrets.yaml` publish nothing. A secret a secrets file already sets to the same value is left to
 * that file; a different value fails, since both would fight over the same secret.
 */
export const pgRoleCiSecrets = ROLES.flatMap((role: PgRoleArgs) => {
  const password = env.postgres.rolePassword(role.name);
  if (!role.ciSecrets?.length || password === undefined) {
    return [];
  }

  return role.ciSecrets.flatMap(({ repository, prefix }) => {
    if (!isRepositoryName(repository)) {
      throw new Error(
        `Postgres role ${role.name} publishes CI secrets to ${repository}, which is not in REPOSITORIES.`,
      );
    }
    if (!SECRET_PREFIX.test(prefix) || prefix.startsWith("GITHUB_")) {
      throw new Error(
        `Postgres role ${role.name} has an invalid CI secret prefix "${prefix}"; use UPPER_SNAKE_CASE not starting with GITHUB_.`,
      );
    }

    return Object.entries(connectionSecrets(role, password)).flatMap(
      ([suffix, value]) => {
        const secretName = `${prefix}_${suffix}`;
        const existing =
          repositoryActionsSecretValues.get(repository)?.[secretName] ??
          sharedSecrets[secretName];
        if (existing === value) {
          return [];
        }
        if (existing !== undefined) {
          throw new Error(
            `${secretName} for Postgres role ${role.name} is already set to a different value by a secrets file for ${repository}; remove it there first.`,
          );
        }

        return [
          new github.ActionsSecret(
            `${GITHUB_OWNER}-repository-${repository}-pg-role-${role.name}-actions-secret-${secretName}`,
            { repository, secretName, value },
            {
              provider,
              dependsOn: [githubRepositories[repository]],
              // takes over a secret moved here from the repository's secrets file instead of
              // creating it again and then deleting it with the file's old resource
              aliases: [
                {
                  name: getRepositoryActionsSecretResourceName(
                    repository,
                    secretName,
                  ),
                },
              ],
            },
          ),
        ];
      },
    );
  });
});
