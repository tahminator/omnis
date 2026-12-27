import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { renderSecretManifest, writePasswordToManifest } from "./manifests";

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
};

function fakeSops(current?: string) {
  return {
    get: mock(async (_args: unknown) => current),
    set: mock(async (_args: unknown) => {}),
    encryptToFile: mock(async (_args: unknown) => {}),
  };
}

test("an existing secrets file gets POSTGRES_PASSWORD set in place", async () => {
  await Bun.write(
    path.join(manifestsDir, manifest.directory, "secrets.yaml"),
    "x",
  );
  const sops = fakeSops();

  expect(
    await writePasswordToManifest({
      manifestsDir,
      manifest,
      password: "pw",
      sops,
    }),
  ).toEqual({ file: "base/production/cal/secrets.yaml", created: false });
  expect(sops.set.mock.calls).toEqual([
    [
      {
        file: "base/production/cal/secrets.yaml",
        index: '["stringData"]["POSTGRES_PASSWORD"]',
        value: "pw",
        cwd: manifestsDir,
      },
    ],
  ]);
  expect(sops.encryptToFile).not.toHaveBeenCalled();
});

test("an existing secrets file that already holds the password is left alone", async () => {
  await Bun.write(
    path.join(manifestsDir, manifest.directory, "secrets.yaml"),
    "x",
  );
  const sops = fakeSops("pw");

  expect(
    await writePasswordToManifest({
      manifestsDir,
      manifest,
      password: "pw",
      sops,
    }),
  ).toBeNull();
  expect(sops.set).not.toHaveBeenCalled();
  expect(sops.encryptToFile).not.toHaveBeenCalled();
});

test("a missing secrets file is created as an encrypted Secret", async () => {
  const sops = fakeSops();

  expect(
    await writePasswordToManifest({
      manifestsDir,
      manifest,
      password: "pw",
      sops,
    }),
  ).toEqual({ file: "base/production/cal/secrets.yaml", created: true });
  expect(sops.encryptToFile.mock.calls).toEqual([
    [
      {
        file: "base/production/cal/secrets.yaml",
        content: renderSecretManifest(manifest, "pw"),
        cwd: manifestsDir,
      },
    ],
  ]);
  expect(sops.set).not.toHaveBeenCalled();
});

test("renderSecretManifest produces a Secret holding only the password", () => {
  expect(Bun.YAML.parse(renderSecretManifest(manifest, "a: b#c"))).toEqual({
    apiVersion: "v1",
    kind: "Secret",
    metadata: { name: "cal-production-secrets", namespace: "production" },
    type: "Opaque",
    stringData: { POSTGRES_PASSWORD: "a: b#c" },
  });
  expect(
    Bun.YAML.parse(
      renderSecretManifest({ directory: "d", secretName: "s" }, "pw"),
    ),
  ).toMatchObject({ metadata: { name: "s" } });
});
