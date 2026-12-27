import { $ } from "bun";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

import { main } from "@/lib/ci";
import { SOPS_RECIPIENT_GITHUB_USERS, sopsPgpFingerprints } from "@/sops/keys";

const { sopsConfig } = await yargs(hideBin(process.argv))
  .option("sopsConfig", {
    type: "string",
    describe: "`.sops.yaml` whose recipients must all be importable",
    demandOption: true,
  })
  .strict()
  .parse();

await main(async () => {
  for (const user of SOPS_RECIPIENT_GITHUB_USERS) {
    const response = await fetch(`https://github.com/${user}.gpg`);
    if (!response.ok) {
      throw new Error(
        `Fetching ${user}'s GPG keys failed: ${response.status} ${response.statusText}`,
      );
    }
    await $`gpg --batch --import < ${response}`.quiet();
    console.log(`Imported GPG keys of ${user}.`);
  }

  const keyring = await $`gpg --batch --with-colons --list-keys`.quiet().text();
  const missing = sopsPgpFingerprints(await Bun.file(sopsConfig).text()).filter(
    (fingerprint) => !keyring.includes(`:${fingerprint}:`),
  );
  if (missing.length > 0) {
    throw new Error(
      `No public key for ${missing.join(", ")} from ${sopsConfig}; add its owner to SOPS_RECIPIENT_GITHUB_USERS.`,
    );
  }
});
