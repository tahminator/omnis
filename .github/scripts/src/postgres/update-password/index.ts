import { GitHubClient } from "@tahminator/pipeline";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

import { GITHUB_OWNER, GITHUB_REPOSITORY } from "@/const";
import { main } from "@/lib/ci";
import { commitNewRolePasswords } from "@/postgres/lib/passwords";
import { findLoginRole } from "@/postgres/lib/roles";

const { prId, ref, runUrl, name } = await yargs(hideBin(process.argv))
  .option("prId", { type: "number", demandOption: true })
  .option("ref", {
    type: "string",
    describe: "PR head branch to push the commit to",
    demandOption: true,
  })
  .option("runUrl", { type: "string", demandOption: true })
  .option("name", {
    type: "string",
    describe: "Postgres login role to rotate",
    demandOption: true,
  })
  .strict()
  .parse();

await main(async () => {
  const github = await GitHubClient.createWithGithubAppTokenFromEnv();
  const report = (message: string) =>
    github.sendPrMessage({
      prId,
      message,
      owner: GITHUB_OWNER,
      repository: GITHUB_REPOSITORY,
    });

  try {
    const role = findLoginRole(name).name;
    const sha = await commitNewRolePasswords({
      roles: [role],
      branch: ref,
      message: `Rotate Postgres password for ${role}`,
    });
    await report(
      `Generated a new Postgres password for \`${role}\` in ${sha}. ([run](${runUrl}))`,
    );
  } catch (e) {
    await report(
      `Failed to update the Postgres password for \`${name}\`: ${e instanceof Error ? e.message : e} ([run](${runUrl}))`,
    );
    throw e;
  }
});
