import { GitClient, GitHubClient, Utils } from "@tahminator/pipeline";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

import { GITHUB_OWNER } from "@/const";
import { main, readRootSecrets } from "@/lib/ci";
import { changedRolePasswords } from "@/postgres/lib/diff";
import { previousTag, readSecretsAt } from "@/postgres/lib/history";
import { writePasswordToManifest } from "@/postgres/lib/manifests";
import { ROOT_SECRETS_FILE } from "@/postgres/lib/passwords";
import { findLoginRole, pgRolePasswordKey } from "@/postgres/lib/roles";

const MANIFESTS_REPOSITORY = "k8s-personal";

const { tag, manifestsDir } = await yargs(hideBin(process.argv))
  .option("tag", {
    type: "string",
    describe: "Tag being deployed",
    demandOption: true,
  })
  .option("manifestsDir", {
    type: "string",
    describe: `Checkout of ${GITHUB_OWNER}/${MANIFESTS_REPOSITORY}`,
    demandOption: true,
  })
  .strict()
  .parse();

await main(async () => {
  const secrets = await readRootSecrets();
  const since = await previousTag(tag);
  const roles = changedRolePasswords(
    await readSecretsAt({ ref: since, file: ROOT_SECRETS_FILE }),
    secrets,
  );
  if (roles.length === 0) {
    console.log(`No Postgres passwords changed since ${since}.`);
    return;
  }

  const files: string[] = [];
  for (const name of roles) {
    const { manifests = [] } = findLoginRole(name);
    if (manifests.length === 0) {
      console.warn(
        `Postgres role ${name} has no manifests configured; its password was not written anywhere.`,
      );
      continue;
    }

    for (const manifest of manifests) {
      const { file, created } = await writePasswordToManifest({
        manifestsDir,
        manifest,
        password: Utils.required(secrets[pgRolePasswordKey(name)]),
      });
      files.push(file);
      console.log(
        `${created ? "Created" : "Updated"} ${file} with the password for ${name}.`,
      );
    }
  }

  const git = GitClient.create({ cwd: manifestsDir });
  const message = `Update Postgres passwords from omnis ${tag}`;
  if (!(await git.commit({ message, paths: files }))) {
    console.log("Manifests already have the current passwords.");
    return;
  }

  const branch = `omnis-postgres-passwords-${tag}-${Utils.generateShortId()}`;
  await git.push({ branch });

  const github = await GitHubClient.createWithGithubAppTokenFromEnv();
  const pr = await github.createPr({
    head: branch,
    title: message,
    body: `Automated Postgres password update for ${roles.map((r) => `\`${r}\``).join(", ")} from [${GITHUB_OWNER}/omnis ${tag}](https://github.com/${GITHUB_OWNER}/omnis/releases/tag/${tag}).`,
    owner: GITHUB_OWNER,
    repository: MANIFESTS_REPOSITORY,
  });

  const merged = await Utils.waitUntil({
    attempts: 10,
    intervalMs: 3000,
    predicate: () =>
      github
        .mergePr({
          prId: pr.number,
          owner: GITHUB_OWNER,
          repository: MANIFESTS_REPOSITORY,
        })
        .then(() => true)
        .catch((e: unknown) => {
          console.warn(`Merge attempt failed: ${e}`);
          return false;
        }),
  });
  if (!merged) {
    throw new Error(`Could not merge ${pr.html_url}`);
  }
  console.log(`Merged ${pr.html_url}`);
});
