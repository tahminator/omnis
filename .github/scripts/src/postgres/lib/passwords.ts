import { GitClient } from "@tahminator/pipeline";

import { generatePassword } from "./password";
import { pgRolePasswordKey } from "./roles";
import { sopsSet } from "./sops";

export const ROOT_SECRETS_FILE = "secrets.yaml";

/**
 * Generates a password for each role into the root secrets file, commits it, and pushes the commit
 * to `branch`. Returns the commit sha, or `null` when there was nothing to commit.
 */
export async function commitNewRolePasswords({
  roles,
  branch,
  message,
  cwd = process.cwd(),
  set = sopsSet,
}: {
  roles: readonly string[];
  branch: string;
  message: string;
  cwd?: string;
  set?: typeof sopsSet;
}): Promise<string | null> {
  for (const role of roles) {
    const password = generatePassword();
    console.log(`::add-mask::${password}`);
    await set({
      file: ROOT_SECRETS_FILE,
      index: `[${JSON.stringify(pgRolePasswordKey(role))}]`,
      value: password,
      cwd,
    });
  }

  const git = GitClient.create({ cwd });
  const sha = await git.commit({ message, paths: [ROOT_SECRETS_FILE] });
  if (sha) {
    await git.push({ branch });
  }
  return sha;
}
