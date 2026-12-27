import { GitHubClient } from "@tahminator/pipeline";
import { $ } from "bun";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

import { GITHUB_OWNER, GITHUB_REPOSITORY } from "@/const";
import { main, readRootSecrets } from "@/lib/ci";
import { commitNewRolePasswords } from "@/postgres/lib/passwords";
import { createdRoleNames } from "@/postgres/lib/preview";
import { rolesMissingPasswords } from "@/postgres/lib/roles";

const { prId, ref, runUrl } = await yargs(hideBin(process.argv))
  .option("prId", { type: "number", demandOption: true })
  .option("ref", {
    type: "string",
    describe: "PR head branch to push the commit to",
    demandOption: true,
  })
  .option("runUrl", { type: "string", demandOption: true })
  .strict()
  .parse();

const MESSAGE_KEY = "create-postgres-passwords";

await main(async () => {
  const secrets = await readRootSecrets();
  const github = await GitHubClient.createWithGithubAppTokenFromEnv();
  const report = (message: string) =>
    github.sendPrMessage({
      prId,
      key: MESSAGE_KEY,
      message,
      owner: GITHUB_OWNER,
      repository: GITHUB_REPOSITORY,
    });

  try {
    const preview =
      await $`pulumi preview --stack main --json --non-interactive`
        .env({ ...process.env, ...secrets })
        .quiet()
        .nothrow();
    if (preview.exitCode !== 0) {
      throw new Error(`pulumi preview failed:\n${preview.stderr.toString()}`);
    }

    const roles = rolesMissingPasswords(
      createdRoleNames(JSON.parse(preview.stdout.toString())),
      secrets,
    );
    if (roles.length === 0) {
      await report(
        `No new Postgres login roles without a password. ([run](${runUrl}))`,
      );
      return;
    }

    const sha = await commitNewRolePasswords({
      roles,
      branch: ref,
      message: `Add Postgres passwords for ${roles.join(", ")}`,
    });
    await report(
      `Generated Postgres passwords for ${roles.map((r) => `\`${r}\``).join(", ")} in ${sha}. ([run](${runUrl}))`,
    );
  } catch (e) {
    await report(`Failed to create Postgres passwords. ([run](${runUrl}))`);
    throw e;
  }
});
