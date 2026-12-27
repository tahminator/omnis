import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import {
  CLUSTER_POSTGRES,
  connectionValues,
  renderSecretManifest,
  writeValuesToManifest,
} from "./manifests";

let manifestsDir: string;

beforeEach(async () => {
  manifestsDir = await mkdtemp(path.join(tmpdir(), "manifests-"));
});

afterEach(async () => {
  await rm(manifestsDir, { recursive: true, force: true });
});

const manifest = {
  directory: "base/production/cal",
  secretName: "cal-production-secrets",
  namespace: "production",
  database: "cal",
};

const values = connectionValues("forthepeople-sa", manifest, "pw");

function fakeSops(current?: Record<string, unknown>) {
  return {
    decryptJson: mock(async (_args: unknown): Promise<unknown> => current),
    set: mock(async (_args: unknown) => {}),
    encryptToFile: mock(async (_args: unknown) => {}),
  };
}

async function writeExistingFile() {
  await Bun.write(
    path.join(manifestsDir, manifest.directory, "secrets.yaml"),
    "x",
  );
}

test("connectionValues points the app at the in-cluster Postgres as the role", () => {
  expect(values).toEqual({
    POSTGRES_HOST: CLUSTER_POSTGRES.host,
    POSTGRES_PORT: CLUSTER_POSTGRES.port,
    POSTGRES_DATABASE: "cal",
    POSTGRES_USERNAME: "forthepeople-sa",
    POSTGRES_PASSWORD: "pw",
  });
});

test("an existing secrets file only gets the keys whose value differs", async () => {
  await writeExistingFile();
  const sops = fakeSops({
    DATABASE_URL: "postgres://other",
    POSTGRES_PASSWORD: "pw",
    POSTGRES_HOST: CLUSTER_POSTGRES.host,
    POSTGRES_PORT: 5432,
  });

  expect(
    await writeValuesToManifest({ manifestsDir, manifest, values, sops }),
  ).toEqual({
    file: "base/production/cal/secrets.yaml",
    created: false,
    keys: ["POSTGRES_PORT", "POSTGRES_DATABASE", "POSTGRES_USERNAME"],
  });
  expect(sops.set.mock.calls.map(([args]) => args)).toEqual([
    {
      file: "base/production/cal/secrets.yaml",
      index: '["stringData"]["POSTGRES_PORT"]',
      value: "5432",
      cwd: manifestsDir,
    },
    {
      file: "base/production/cal/secrets.yaml",
      index: '["stringData"]["POSTGRES_DATABASE"]',
      value: "cal",
      cwd: manifestsDir,
    },
    {
      file: "base/production/cal/secrets.yaml",
      index: '["stringData"]["POSTGRES_USERNAME"]',
      value: "forthepeople-sa",
      cwd: manifestsDir,
    },
  ]);
  expect(sops.encryptToFile).not.toHaveBeenCalled();
});

test("an existing secrets file that already holds every value is left alone", async () => {
  await writeExistingFile();
  const sops = fakeSops({ ...values, OTHER: "x" });

  expect(
    await writeValuesToManifest({ manifestsDir, manifest, values, sops }),
  ).toBeNull();
  expect(sops.set).not.toHaveBeenCalled();
});

test("a missing secrets file is created as an encrypted Secret", async () => {
  const sops = fakeSops();

  expect(
    await writeValuesToManifest({ manifestsDir, manifest, values, sops }),
  ).toEqual({
    file: "base/production/cal/secrets.yaml",
    created: true,
    keys: Object.keys(values),
  });
  expect(sops.encryptToFile.mock.calls).toEqual([
    [
      {
        file: "base/production/cal/secrets.yaml",
        content: renderSecretManifest(manifest, values),
        cwd: manifestsDir,
      },
    ],
  ]);
  expect(sops.set).not.toHaveBeenCalled();
});

test("renderSecretManifest produces a Secret holding exactly the given values", () => {
  expect(
    Bun.YAML.parse(renderSecretManifest(manifest, { A: "a: b#c", B: "5432" })),
  ).toEqual({
    apiVersion: "v1",
    kind: "Secret",
    metadata: { name: "cal-production-secrets", namespace: "production" },
    type: "Opaque",
    stringData: { A: "a: b#c", B: "5432" },
  });
  expect(
    Bun.YAML.parse(
      renderSecretManifest(
        { directory: "d", secretName: "s", database: "d" },
        {},
      ),
    ),
  ).toMatchObject({ metadata: { name: "s" } });
});
