import "@/github/repositories/secrets/all";

import * as github from "@pulumi/github";
import { EnvClient, EnvClientStrategy } from "@tahminator/pipeline";
import { readdirSync } from "node:fs";
import { basename } from "node:path";

import { GITHUB_OWNER } from "@/github/inputs";
import { provider } from "@/github/provider";
import { githubRepositories } from "@/github/repositories";
import {
  REPOSITORIES,
  type GithubRepositoryName,
} from "@/github/repositories/inputs";

const SECRETS_DIR = import.meta.dir;

const envClient = EnvClient.create(EnvClientStrategy.SOPS, {
  skipMasking: true,
});

const getRepositoryActionsSecretResourceName = (
  repositoryName: string,
  secretName: string,
) =>
  `${GITHUB_OWNER}-repository-${repositoryName}-actions-secret-${secretName}`;

const isRepositoryName = (name: string): name is GithubRepositoryName =>
  name in REPOSITORIES;

const secretFiles = readdirSync(SECRETS_DIR).filter((f) => f.endsWith(".yaml"));

const readSecretFiles = async () => {
  const results: [string, Record<string, string>][] = [];
  // gpg-agent intermittently fails concurrent decrypts, so files are read one at a time.
  for (const filename of secretFiles) {
    results.push([
      filename,
      await envClient.readFromEnv(filename, { baseDir: SECRETS_DIR }),
    ]);
  }
  return results;
};

const secretFileContents = await readSecretFiles();

/**
 * Actions secret names each repository gets from its `secrets/<repository>.yaml` file.
 */
export const repositoryActionsSecretNames = new Map(
  secretFileContents.map(([filename, secrets]) => [
    basename(filename, ".yaml"),
    new Set(Object.keys(secrets)),
  ]),
);

export const githubRepositoryActionsSecrets = secretFileContents
  .map(([filename, secrets]) => {
    const repositoryName = basename(filename, ".yaml");
    if (!isRepositoryName(repositoryName)) {
      throw new Error(
        `src/github/repositories/secrets/${filename} does not match any repository in REPOSITORIES.`,
      );
    }

    return Object.entries(secrets).map(
      ([secretName, value]) =>
        new github.ActionsSecret(
          getRepositoryActionsSecretResourceName(repositoryName, secretName),
          {
            repository: repositoryName,
            secretName,
            value,
          },
          {
            provider,
            dependsOn: [githubRepositories[repositoryName]],
          },
        ),
    );
  })
  .flat();
