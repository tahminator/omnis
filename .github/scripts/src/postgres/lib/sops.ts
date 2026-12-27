import { $ } from "bun";

/**
 * Sets `index` (e.g. `["stringData"]["KEY"]`) of an encrypted file to a string `value`. The value
 * goes through stdin so it never shows up in process listings.
 */
export async function sopsSet({
  file,
  index,
  value,
  cwd,
}: {
  file: string;
  index: string;
  value: string;
  cwd?: string;
}) {
  await $`sops set --value-stdin ${file} ${index} < ${new Response(JSON.stringify(value))}`
    .cwd(cwd ?? process.cwd())
    .quiet();
}

/**
 * Encrypts `content` into `file` using the `.sops.yaml` creation rules found from `cwd`, without
 * writing the plaintext to disk.
 */
export async function sopsEncryptToFile({
  file,
  content,
  cwd,
}: {
  file: string;
  content: string;
  cwd?: string;
}) {
  const encrypted =
    await $`sops encrypt --filename-override ${file} /dev/stdin < ${new Response(content)}`
      .cwd(cwd ?? process.cwd())
      .quiet()
      .text();
  await Bun.write(`${cwd ?? process.cwd()}/${file}`, encrypted);
}
