import { pgRolePasswordKey } from "@/postgres/roles/inputs";

export function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`$${key} not found in environment but is required.`);
  }
  return value;
}

export function optional(key: string): string | undefined {
  return process.env[key];
}

export const env = {
  cloudflare: {
    apiToken: required("CLOUDFLARE_API_TOKEN"),
  },
  github: {
    // APP
    appId: required("GITHUB_APP_APP_ID"),
    installationId: required("GITHUB_APP_INSTALLATION_ID"),
    pemContent: required("GITHUB_APP_PEM_CONTENT"),
    // PAT
    token: required("GITHUB_PAT"),
  },
  postgres: {
    host: required("POSTGRES_HOST"),
    port: Number(required("POSTGRES_PORT")),
    username: required("POSTGRES_USERNAME"),
    password: required("POSTGRES_PASSWORD"),
    rolePassword: (role: string) => optional(pgRolePasswordKey(role)),
  },
} as const;
