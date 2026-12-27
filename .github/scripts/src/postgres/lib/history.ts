import { EnvClient, EnvClientStrategy } from "@tahminator/pipeline";
import { $ } from "bun";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;

/**
 * The highest `x.y.z` tag below `tag`. Release tags sit on their own version-bump commits rather
 * than on the main branch, so ancestry cannot be used to find it.
 */
export async function previousTag(tag: string, cwd = process.cwd()) {
  const version = parseVersion(tag);
  if (!version) {
    throw new Error(`${tag} is not an x.y.z release tag`);
  }

  const previous = (await $`git tag --list`.cwd(cwd).quiet().text())
    .split("\n")
    .flatMap((t) => {
      const v = parseVersion(t);
      return v && compareVersions(v, version) < 0 ? [{ tag: t, v }] : [];
    })
    .sort((a, b) => compareVersions(b.v, a.v))[0];

  if (!previous) {
    throw new Error(`No release tag before ${tag}`);
  }
  return previous.tag;
}

function parseVersion(tag: string) {
  const match = SEMVER.exec(tag);
  return match ? match.slice(1).map(Number) : null;
}

function compareVersions(a: number[], b: number[]) {
  for (let i = 0; i < 3; i++) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) {
      return diff;
    }
  }
  return 0;
}

/**
 * Decrypts `file` as it was at `ref`.
 */
export async function readSecretsAt({
  ref,
  file,
  cwd = process.cwd(),
}: {
  ref: string;
  file: string;
  cwd?: string;
}): Promise<Record<string, string>> {
  const dir = await mkdtemp(path.join(tmpdir(), "omnis-secrets-"));
  try {
    const name = path.basename(file);
    await Bun.write(
      path.join(dir, name),
      await $`git show ${`${ref}:${file}`}`.cwd(cwd).quiet().arrayBuffer(),
    );
    return await EnvClient.create(EnvClientStrategy.SOPS).readFromEnv(name, {
      baseDir: dir,
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
