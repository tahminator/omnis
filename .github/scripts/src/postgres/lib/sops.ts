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
 * Decrypts the value at `index` of an encrypted file as JSON, or `undefined` when the file has no
 * such key.
 */
export async function sopsDecryptJson({
  file,
  index,
  cwd,
}: {
  file: string;
  index: string;
  cwd?: string;
}): Promise<unknown> {
  const result =
    await $`sops decrypt --extract ${index} --output-type json ${file}`
      .cwd(cwd ?? process.cwd())
      .quiet()
      .nothrow();
  if (result.exitCode === 0) {
    return JSON.parse(result.stdout.toString());
  }
  if (result.stderr.toString().includes("not found")) {
    return undefined;
  }
  throw new Error(
    `sops could not read ${index} from ${file}: ${result.stderr.toString()}`,
  );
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
  // sops reads stdin itself when no file is given; opening /dev/stdin fails on Linux when Bun
  // hands it a socket
  const encrypted =
    await $`sops encrypt --filename-override ${file} --input-type yaml --output-type yaml < ${new Response(content)}`
      .cwd(cwd ?? process.cwd())
      .quiet()
      .text();
  await Bun.write(`${cwd ?? process.cwd()}/${file}`, encrypted);
}
