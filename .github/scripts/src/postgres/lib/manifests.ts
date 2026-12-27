import path from "node:path";

import type { PgRoleManifest } from "../../../../../src/postgres/roles/inputs";

import { sopsEncryptToFile, sopsSet } from "./sops";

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

/**
 * Writes `password` as `POSTGRES_PASSWORD` into the manifest's `secrets.yaml`, creating the file
 * when the app has none yet. Kustomization wiring for a new file is left to a manual follow-up.
 */
export async function writePasswordToManifest({
  manifestsDir,
  manifest,
  password,
  sops = { set: sopsSet, encryptToFile: sopsEncryptToFile },
}: {
  manifestsDir: string;
  manifest: PgRoleManifest;
  password: string;
  sops?: { set: typeof sopsSet; encryptToFile: typeof sopsEncryptToFile };
}): Promise<ManifestWriteResult> {
  const file = path.posix.join(manifest.directory, SECRETS_FILE);

  if (await Bun.file(path.join(manifestsDir, file)).exists()) {
    await sops.set({
      file,
      index: `["stringData"][${JSON.stringify(MANIFEST_PASSWORD_KEY)}]`,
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
