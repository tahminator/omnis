import path from "node:path";

import type { PgRoleManifest } from "../../../../../src/postgres/roles/inputs";

import { sopsEncryptToFile, sopsGet, sopsSet } from "./sops";

export const MANIFEST_PASSWORD_KEY = "POSTGRES_PASSWORD";
const SECRETS_FILE = "secrets.yaml";

export function renderSecretManifest(
  manifest: PgRoleManifest,
  password: string,
): string {
  const metadata = [
    `  name: ${manifest.secretName}`,
    ...(manifest.namespace ? [`  namespace: ${manifest.namespace}`] : []),
  ];
  return [
    "apiVersion: v1",
    "kind: Secret",
    "metadata:",
    ...metadata,
    "type: Opaque",
    "stringData:",
    `  ${MANIFEST_PASSWORD_KEY}: ${JSON.stringify(password)}`,
    "",
  ].join("\n");
}

export type ManifestWriteResult = {
  /**
   * Path of the secrets file, relative to the manifests repository.
   */
  file: string;
  created: boolean;
};

const PASSWORD_INDEX = `["stringData"][${JSON.stringify(MANIFEST_PASSWORD_KEY)}]`;

/**
 * Writes `password` as `POSTGRES_PASSWORD` into the manifest's `secrets.yaml`, creating the file
 * when the app has none yet, and returns `null` when it already holds that password. Kustomization
 * wiring for a new file is left to a manual follow-up.
 */
export async function writePasswordToManifest({
  manifestsDir,
  manifest,
  password,
  sops = { get: sopsGet, set: sopsSet, encryptToFile: sopsEncryptToFile },
}: {
  manifestsDir: string;
  manifest: PgRoleManifest;
  password: string;
  sops?: {
    get: typeof sopsGet;
    set: typeof sopsSet;
    encryptToFile: typeof sopsEncryptToFile;
  };
}): Promise<ManifestWriteResult | null> {
  const file = path.posix.join(manifest.directory, SECRETS_FILE);

  if (await Bun.file(path.join(manifestsDir, file)).exists()) {
    const current = await sops.get({
      file,
      index: PASSWORD_INDEX,
      cwd: manifestsDir,
    });
    if (current === password) {
      return null;
    }

    await sops.set({
      file,
      index: PASSWORD_INDEX,
      value: password,
      cwd: manifestsDir,
    });
    return { file, created: false };
  }

  await sops.encryptToFile({
    file,
    content: renderSecretManifest(manifest, password),
    cwd: manifestsDir,
  });
  return { file, created: true };
}
