import * as cloudflare from "@pulumi/cloudflare";

import { env } from "@/env";

export const provider = new cloudflare.Provider("cloudflare", {
  apiToken: env.cloudflare.apiToken,
});
