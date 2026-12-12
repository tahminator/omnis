import type { CloudflareZoneName } from "@/cloudflare/inputs";

/**
 * `PRESERVE_METHOD` variants force clients to repeat the original method and body (e.g. a POST stays a POST);
 * the others let clients switch to GET.
 */
export const RedirectStatusCode = {
  /** 301 Moved Permanently */
  PERMANENT: 301,
  /** 302 Found */
  TEMPORARY: 302,
  /** 307 Temporary Redirect */
  TEMPORARY_PRESERVE_METHOD: 307,
  /** 308 Permanent Redirect */
  PERMANENT_PRESERVE_METHOD: 308,
} as const;

export type RedirectStatusCode =
  (typeof RedirectStatusCode)[keyof typeof RedirectStatusCode];

export type RedirectRuleInput = {
  /** Shown as the rule name in the dashboard. */
  description: string;
  hostname: string;
  targetUrl: string;
  statusCode: RedirectStatusCode;
  preserveQueryString: boolean;
};

export type RedirectRulesetInput = {
  /**
   * Cloudflare id of the zone's existing redirect ruleset that Pulumi has not seen yet; the ruleset is imported instead of created.
   * Set to `undefined` after Pulumi has successfully reconciled state __AFTER MERGING SAID CHANGE__.
   * A zone can only have one redirect ruleset, so creating one fails if the zone already has it.
   */
  bootstrapId?: string;
  rules: readonly RedirectRuleInput[];
};

export const REDIRECT_RULESETS = {
  "tahmid.io": {
    bootstrapId: "afd283702d4e4b1bba49d7cc04af5293",
    rules: [
      {
        description: "status.tahmid.io",
        hostname: "status.tahmid.io",
        targetUrl: "https://stats.uptimerobot.com/yxjGrJ5l8S",
        statusCode: RedirectStatusCode.TEMPORARY,
        preserveQueryString: false,
      },
    ],
  },
} as const satisfies Partial<Record<CloudflareZoneName, RedirectRulesetInput>>;
