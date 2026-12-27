/**
 * GitHub users whose public GPG keys (https://github.com/<user>.gpg) CI imports so it can encrypt
 * new sops files for every recipient, not just its own key.
 */
export const SOPS_RECIPIENT_GITHUB_USERS = ["tahminator"] as const;

/**
 * PGP fingerprints referenced by the creation rules of a `.sops.yaml`.
 */
export function sopsPgpFingerprints(sopsConfig: string): string[] {
  const config = Bun.YAML.parse(sopsConfig) as {
    creation_rules?: { pgp?: string }[];
  };

  return [
    ...new Set(
      (config.creation_rules ?? []).flatMap(({ pgp }) =>
        (pgp ?? "")
          .split(",")
          .map((fingerprint) => fingerprint.trim().toUpperCase())
          .filter(Boolean),
      ),
    ),
  ];
}
