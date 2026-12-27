import { EnvClient, EnvClientStrategy } from "@tahminator/pipeline";

export async function readRootSecrets() {
  return EnvClient.create(EnvClientStrategy.SOPS).readFromEnv("secrets.yaml");
}

export async function main(run: () => Promise<void>) {
  try {
    await run();
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}
