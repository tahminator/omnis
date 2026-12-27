import { $ } from "bun";
import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { commitNewRolePasswords, ROOT_SECRETS_FILE } from "./passwords";

let repo: string;
let remote: string;

beforeEach(async () => {
  repo = await mkdtemp(path.join(tmpdir(), "omnis-repo-"));
  remote = await mkdtemp(path.join(tmpdir(), "omnis-remote-"));
  await $`git init -q --bare ${remote}`.quiet();
  await $`git -C ${repo} init -q -b main`.quiet();
  await $`git -C ${repo} config user.email ci@example.com`.quiet();
  await $`git -C ${repo} config user.name ci`.quiet();
  await $`git -C ${repo} remote add origin ${remote}`.quiet();
  await Bun.write(path.join(repo, ROOT_SECRETS_FILE), "{}\n");
  await Bun.write(path.join(repo, "other.txt"), "x\n");
  await $`git -C ${repo} add -A`.quiet();
  await $`git -C ${repo} commit -q -m init`.quiet();
});

afterEach(async () => {
  await rm(repo, { recursive: true, force: true });
  await rm(remote, { recursive: true, force: true });
});

// stands in for sops by writing the key and a placeholder into the file
const fakeSet = mock(
  async ({
    file,
    index,
    cwd,
  }: {
    file: string;
    index: string;
    value: string;
    cwd?: string;
  }) => {
    const target = path.join(cwd ?? "", file);
    await Bun.write(target, `${await Bun.file(target).text()}${index}\n`);
  },
);

test("passwords for every role are committed and pushed to the branch", async () => {
  await Bun.write(path.join(repo, "other.txt"), "unrelated change\n");
  fakeSet.mockClear();

  const sha = await commitNewRolePasswords({
    roles: ["cal-app", "fin-app"],
    branch: "feature",
    message: "Add passwords",
    cwd: repo,
    set: fakeSet,
  });

  expect(fakeSet.mock.calls.map(([args]) => args.index)).toEqual([
    '["PG_ROLE_cal-app"]',
    '["PG_ROLE_fin-app"]',
  ]);
  const values = fakeSet.mock.calls.map(([args]) => args.value);
  expect(new Set(values).size).toBe(2);
  expect(
    (await $`git -C ${remote} rev-parse refs/heads/feature`.text()).trim(),
  ).toBe(sha ?? "");
  expect(
    (await $`git -C ${repo} show --name-only --format= HEAD`.text()).trim(),
  ).toBe(ROOT_SECRETS_FILE);
});

test("nothing is pushed when no role needs a password", async () => {
  expect(
    await commitNewRolePasswords({
      roles: [],
      branch: "feature",
      message: "Add passwords",
      cwd: repo,
      set: fakeSet,
    }),
  ).toBeNull();
  expect((await $`git -C ${remote} branch --list feature`.text()).trim()).toBe(
    "",
  );
});
