import { GitClient, GitHubClient, Utils } from "@tahminator/pipeline";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

import { GITHUB_OWNER } from "@/const";
import { main, readRootSecrets } from "@/lib/ci";
import {
  connectionValues,
  writeValuesToManifest,
} from "@/postgres/lib/manifests";
import { PG_ROLES, pgRolePasswordKey } from "@/postgres/lib/roles";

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

  const files: string[] = [];
  const roles = new Set<string>();
  for (const { name, manifests = [] } of PG_ROLES) {
    const password = secrets[pgRolePasswordKey(name)];
    if (password === undefined) {
      continue;
    }

    for (const manifest of manifests) {
      const result = await writeValuesToManifest({
        manifestsDir,
        manifest,
        values: connectionValues(name, manifest, password),
      });
      if (result) {
        files.push(result.file);
        roles.add(name);
        console.log(
          `${result.created ? "Created" : "Updated"} ${result.file} with ${result.keys.join(", ")} for ${name}.`,
        );
      }
    }
  }

  if (files.length === 0) {
    console.log("Manifests already have the current Postgres credentials.");
    return;
  }

  const git = GitClient.create({ cwd: manifestsDir });
  const message = `Update Postgres passwords from omnis ${tag}`;
  if (!(await git.commit({ message, paths: files }))) {
    return;
  }

  const branch = `omnis-postgres-passwords-${tag}-${Utils.generateShortId()}`;
  await git.push({ branch });

  const github = await GitHubClient.createWithGithubAppTokenFromEnv();
  const pr = await github.createPr({
    head: branch,
    title: message,
    body: `Automated Postgres password update for ${[...roles].map((r) => `\`${r}\``).join(", ")} from [${GITHUB_OWNER}/omnis ${tag}](https://github.com/${GITHUB_OWNER}/omnis/releases/tag/${tag}).`,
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
