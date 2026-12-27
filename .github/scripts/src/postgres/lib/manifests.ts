import path from "node:path";

import type { PgRoleManifest } from "../../../../../src/postgres/roles/inputs";

import { sopsDecryptJson, sopsEncryptToFile, sopsSet } from "./sops";

const SECRETS_FILE = "secrets.yaml";

/**
 * The Postgres cluster as pods reach it, from k8s-personal's `infrastructure/postgres` service.
 */
export const CLUSTER_POSTGRES = {
  host: "postgres.infrastructure.svc.cluster.local",
  port: "5432",
} as const;

/**
 * `stringData` keys CD keeps in a role's manifests.
 */
export function connectionValues(
  role: string,
  manifest: PgRoleManifest,
  password: string,
): Record<string, string> {
  return {
    POSTGRES_HOST: CLUSTER_POSTGRES.host,
    POSTGRES_PORT: CLUSTER_POSTGRES.port,
    POSTGRES_DATABASE: manifest.database,
    POSTGRES_USERNAME: role,
    POSTGRES_PASSWORD: password,
  };
}

export function renderSecretManifest(
  manifest: PgRoleManifest,
  values: Record<string, string>,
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
    ...Object.entries(values).map(
      ([key, value]) => `  ${key}: ${JSON.stringify(value)}`,
    ),
    "",
  ].join("\n");
}

export type ManifestWriteResult = {
  /**
   * Path of the secrets file, relative to the manifests repository.
   */
  file: string;
  created: boolean;
  /**
   * Keys that were written.
   */
  keys: string[];
};

/**
 * Writes `values` into the manifest's `secrets.yaml` `stringData`, creating the file when the app
 * has none yet, and returns `null` when every key already holds its value. Other keys are left
 * alone. Kustomization wiring for a new file is left to a manual follow-up.
 */
export async function writeValuesToManifest({
  manifestsDir,
  manifest,
  values,
  sops = {
    decryptJson: sopsDecryptJson,
    set: sopsSet,
    encryptToFile: sopsEncryptToFile,
  },
}: {
  manifestsDir: string;
  manifest: PgRoleManifest;
  values: Record<string, string>;
  sops?: {
    decryptJson: typeof sopsDecryptJson;
    set: typeof sopsSet;
    encryptToFile: typeof sopsEncryptToFile;
  };
}): Promise<ManifestWriteResult | null> {
  const file = path.posix.join(manifest.directory, SECRETS_FILE);

  if (!(await Bun.file(path.join(manifestsDir, file)).exists())) {
    await sops.encryptToFile({
      file,
      content: renderSecretManifest(manifest, values),
      cwd: manifestsDir,
    });
    return { file, created: true, keys: Object.keys(values) };
  }

  const current = (await sops.decryptJson({
    file,
    index: '["stringData"]',
    cwd: manifestsDir,
  })) as Record<string, unknown> | undefined;

  const keys = Object.keys(values).filter(
    (key) => current?.[key] !== values[key],
  );
  for (const key of keys) {
    await sops.set({
      file,
      index: `["stringData"][${JSON.stringify(key)}]`,
      value: values[key] ?? "",
      cwd: manifestsDir,
    });
  }
  return keys.length > 0 ? { file, created: false, keys } : null;
}
