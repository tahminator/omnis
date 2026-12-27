import { $ } from "bun";
import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { previousTag } from "./history";

let repo: string;

beforeAll(async () => {
  repo = await mkdtemp(path.join(tmpdir(), "omnis-tags-"));
  await $`git -C ${repo} init -q -b main`.quiet();
  await $`git -C ${repo} config user.email ci@example.com`.quiet();
  await $`git -C ${repo} config user.name ci`.quiet();
  // like create-tag, each release tag sits on its own commit off main
  for (const tag of ["1.0.9", "1.0.10", "1.1.0"]) {
    await $`git -C ${repo} commit -q --allow-empty -m main`.quiet();
    await $`git -C ${repo} checkout -q --detach`.quiet();
    await $`git -C ${repo} commit -q --allow-empty -m ${tag}`.quiet();
    await $`git -C ${repo} tag ${tag}`.quiet();
    await $`git -C ${repo} checkout -q main`.quiet();
  }
  await $`git -C ${repo} tag backup/pre-linearize`.quiet();
});

afterAll(async () => {
  await rm(repo, { recursive: true, force: true });
});

test("previousTag returns the highest release below the given tag", async () => {
  expect(await previousTag("1.1.0", repo)).toBe("1.0.10");
  expect(await previousTag("1.0.10", repo)).toBe("1.0.9");
});

test("previousTag fails for the first release and for non-release tags", async () => {
  await expect(previousTag("1.0.9", repo)).rejects.toThrow(/No release tag/);
  await expect(previousTag("backup/pre-linearize", repo)).rejects.toThrow(
    /not an x.y.z/,
  );
});
