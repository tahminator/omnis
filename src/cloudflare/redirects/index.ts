import * as cloudflare from "@pulumi/cloudflare";

import { CLOUDFLARE_ZONE_IDS } from "@/cloudflare/inputs";
import { provider } from "@/cloudflare/provider";
import {
  REDIRECT_RULESETS,
  type RedirectRulesetInput,
} from "@/cloudflare/redirects/inputs";

export const cloudflareRedirectRulesets = Object.entries(REDIRECT_RULESETS).map(
  ([domain, ruleset]: [
    keyof typeof REDIRECT_RULESETS,
    RedirectRulesetInput,
  ]) => {
    const zoneId = CLOUDFLARE_ZONE_IDS[domain];

    return new cloudflare.Ruleset(
      `${domain.replaceAll(".", "-")}-redirect-ruleset`,
      {
        zoneId,
        kind: "zone",
        name: "default",
        phase: "http_request_dynamic_redirect",
        rules: ruleset.rules.map((rule) => ({
          action: "redirect",
          description: rule.description,
          enabled: true,
          expression: `(http.host eq "${rule.hostname}")`,
          actionParameters: {
            fromValue: {
              statusCode: rule.statusCode,
              preserveQueryString: rule.preserveQueryString,
              targetUrl: { value: rule.targetUrl },
            },
          },
        })),
      },
      {
        provider,
        import:
          ruleset.bootstrapId === undefined ?
            undefined
          : `zones/${zoneId}/${ruleset.bootstrapId}`,
      },
    );
  },
);
