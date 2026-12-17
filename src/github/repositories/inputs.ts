import type { RepositoryArgs } from "@pulumi/github";
import type { RepositoryRulesetRules } from "@pulumi/github/types/input";

import { GITHUB_APP_ID } from "@/github/repositories/const";

/**
 * Can be `public` or `private`.
 * If your organization is associated with an enterprise account
 * using GitHub Enterprise Cloud or GitHub Enterprise Server 2.20+,
 * visibility can also be `internal`.
 * The `visibility` parameter overrides the `private` parameter.
 */
type RepositoryVisibility = "public" | "private" | "internal";

/**
 * An actor allowed to bypass a repository ruleset. On a personal account only two
 * actor types are valid: the built-in `RepositoryRole` (e.g. Admin) and a GitHub
 * App via `Integration` (`Team` / `OrganizationAdmin` are org-only). `bypassMode`
 * defaults to `"always"`.
 */
type RepositoryRulesetBypassActor = {
  actorType: "RepositoryRole" | "Integration";
  /**
   * For `RepositoryRole`: built-in role id (5 = Admin, 4 = Maintain, 2 = Write, 1 = Read).
   * For `Integration`: the GitHub App id (see `GITHUB_APP_ID` in `const.ts`).
   */
  actorId: number;
  bypassMode?: "always" | "pull_request";
};

type GithubRepository = {
  /** set to `true` when repository has not been seen by Pulumi yet. Set to `false` after Pulumi has successfully reconciled state __AFTER MERGING SAID CHANGE__. */
  bootstrap: boolean;
  /** Initialize newly created repositories with an initial README commit. */
  autoInit: boolean;
  /** The actual GitHub repository name. Defaults to the config key when omitted. You should only use this when renaming a repository without having it being deleted. */
  oldName?: string;
  /** GitHub usernames invited to this repository. Personal repos only support write-level collaborators, so every listed user gets push access. */
  collaborators: readonly string[];
  description?: RepositoryArgs["description"];
  homepageUrl?: RepositoryArgs["homepageUrl"];
  visibility: RepositoryVisibility;
  repositorySettingOverrides: Partial<RepositoryArgs>;
  mainBranchProtectionOverrides: Partial<RepositoryRulesetRules>;
  /** Actors allowed to bypass this repository's main-branch ruleset, in addition to the owner (admin) bypass applied to every repository. */
  mainBranchProtectionBypass: readonly RepositoryRulesetBypassActor[];
  /** if set to `true`, will exclude default `SonarCloud Code Analysis` status check. You are expected to register your own multi-scanner status checks instead. */
  monorepo: boolean;
  requireLinearHistory: boolean;
  /** if set to `false`, drops the pull request rule from the main-branch ruleset so anyone with write access (including `GITHUB_TOKEN` with `contents: write`) can push directly. Force-push/deletion protections still apply. */
  requirePullRequest: boolean;
};

type RepositoryName = string;

export const DEFAULT_REPOSITORY_SETTINGS: RepositoryArgs = {
  allowMergeCommit: false,
  allowRebaseMerge: true,
  allowSquashMerge: false,
  deleteBranchOnMerge: true,
  allowAutoMerge: true,
} as const;

export const SQUASH_ONLY_MERGE_OVERRIDES: Partial<RepositoryArgs> = {
  allowSquashMerge: true,
  allowRebaseMerge: false,
  allowMergeCommit: false,
} as const;

export const DEFAULT_MAIN_BRANCH_PROTECTIONS: RepositoryRulesetRules = {
  requiredLinearHistory: true,
  nonFastForward: true,
  deletion: false,
  update: false,
  pullRequest: {
    requiredApprovingReviewCount: 0,
    dismissStaleReviewsOnPush: false,
    requireLastPushApproval: false,
    requireCodeOwnerReview: true,
    requiredReviewThreadResolution: true,
  },
  requiredStatusChecks: {
    requiredChecks: [],
    strictRequiredStatusChecksPolicy: true,
  },
};

export const REPOSITORIES = {
  abclang: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "Custom interpreter written in Rust",
    homepageUrl: "https://abclang.tahmid.io",
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {
      requiredStatusChecks: {
        requiredChecks: [
          { context: "Run Tests", integrationId: GITHUB_APP_ID.githubActions },
        ],
      },
    },
  },
  aerospace: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "Aerospace config",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  borders: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "Borders config",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  "ccny-byte-hacks-2025": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "WINNER: BYTE Hacks 2025",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: false,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: { ...SQUASH_ONLY_MERGE_OVERRIDES },
    mainBranchProtectionOverrides: {},
  },
  codeforces: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: undefined,
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  "Coolify-TypeScript-SDK": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description:
      "Developer-friendly & type-safe Typescript SDK specifically catered to leverage the Coolify API.",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  "csci-39548-final": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: undefined,
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: false,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: { ...SQUASH_ONLY_MERGE_OVERRIDES },
    mainBranchProtectionOverrides: {},
  },
  dotfiles: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "My config files",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: false,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [
      {
        actorType: "RepositoryRole",
        actorId: 5,
        bypassMode: "always",
      },
    ],
    repositorySettingOverrides: { ...SQUASH_ONLY_MERGE_OVERRIDES },
    mainBranchProtectionOverrides: {},
  },
  dots: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description:
      "Official DigitalOcean Typescript Client based on the DO OpenAPIv3 specification",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  ginny: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: undefined,
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  "go-example": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: undefined,
    homepageUrl: "https://go.demo.tahmid.io/",
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  "go-live-example": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: undefined,
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  "hackrpi-project": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "HackRPI | Odyssey - To help you enjoy your daily commute",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: false,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: { ...SQUASH_ONLY_MERGE_OVERRIDES },
    mainBranchProtectionOverrides: {},
  },
  "healing-hand": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "Healing Hand Initiative Webpage",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  hunterhacks2025: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "Hunter Hacks 2025 | AllerFree",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: false,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: { ...SQUASH_ONLY_MERGE_OVERRIDES },
    mainBranchProtectionOverrides: {},
  },
  "instalock-web": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description:
      "The web app that interacts with Valorant APIs, built with Express.js and React + Vite",
    homepageUrl: "https://instalock.app",
    monorepo: false,
    requireLinearHistory: false,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: { ...SQUASH_ONLY_MERGE_OVERRIDES },
    mainBranchProtectionOverrides: {
      requiredStatusChecks: {
        requiredChecks: [
          {
            context: "Analyze (javascript-typescript)",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Analyze (go)",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Analyze (actions)",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Build Web Docker image and deploy to Docker Hub",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Build Cron Docker image and deploy to Docker Hub",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Run Acceptance Tests",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          { context: "Run Tests", integrationId: GITHUB_APP_ID.githubActions },
        ],
      },
    },
  },
  "k8s-personal": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: undefined,
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [
      {
        actorType: "Integration",
        actorId: GITHUB_APP_ID.tahmite,
        bypassMode: "always",
      },
    ],
    repositorySettingOverrides: { ...SQUASH_ONLY_MERGE_OVERRIDES },
    mainBranchProtectionOverrides: {},
  },
  leetcode: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: undefined,
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [
      {
        actorType: "RepositoryRole",
        actorId: 5,
        bypassMode: "always",
      },
    ],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  "none-ls.nvim": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description:
      "null-ls.nvim reloaded / Use Neovim as a language server to inject LSP diagnostics, code actions, and more via Lua.",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  nvim: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "My Neovim config",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  omnis: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "Infrastructure-as-code via Pulumi",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {
      requiredStatusChecks: {
        requiredChecks: [
          {
            context: "Preview Pulumi changes",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Create new tag",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          { context: "Run Tests", integrationId: GITHUB_APP_ID.githubActions },
        ],
      },
    },
  },
  "open-api": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "A Monorepo of various packages to power OpenAPI in node",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  "pantry-pal": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "Pantry Pal",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  "pg-aws": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: undefined,
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  dockerfiles: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "Toolsets and software baked into static Docker images",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  pipeline: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "CICD pipeline script library",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {
      requiredStatusChecks: {
        requiredChecks: [
          { context: "Run Tests", integrationId: GITHUB_APP_ID.githubActions },
          {
            context:
              "Test package, build @tahminator/pipeline and deploy beta version to NPM",
            integrationId: GITHUB_APP_ID.githubActions,
          },
        ],
      },
    },
  },
  portfolio: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "My portfolio site built in Next.js",
    homepageUrl: "https://tahmid.io",
    monorepo: false,
    requireLinearHistory: false,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: { ...SQUASH_ONLY_MERGE_OVERRIDES },
    mainBranchProtectionOverrides: {
      requiredStatusChecks: {
        requiredChecks: [
          {
            context: "Build Test Docker Image",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          { context: "Run Tests", integrationId: GITHUB_APP_ID.githubActions },
        ],
      },
    },
  },
  "ramp-fe-challenge-solved": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "Ramp Frontend Challenge (Solved)",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  "rift.lua": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "lua client for rift-wm",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  sapling: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description:
      "A lightweight Express.js dependency injection & route abstraction library",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: false,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: { ...SQUASH_ONLY_MERGE_OVERRIDES },
    mainBranchProtectionOverrides: {
      requiredStatusChecks: {
        requiredChecks: [
          {
            context: "SonarCloud Code Analysis",
            integrationId: GITHUB_APP_ID.sonarCloud,
          },
          { context: "Run Tests", integrationId: GITHUB_APP_ID.githubActions },
        ],
      },
    },
  },
  "simple-bar": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description:
      "A yabai, AeroSpace or FlashSpace status bar widget for \u00dcbersicht",
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    homepageUrl: undefined,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  spotatui: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description:
      "A fully standalone Spotify client for the terminal. Native streaming included, no daemon required.",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: false,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: { ...SQUASH_ONLY_MERGE_OVERRIDES },
    mainBranchProtectionOverrides: {},
  },
  "springboot-react-example": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "Todo App built with SpringBoot and React",
    homepageUrl: "https://spring.demo.tahmid.io",
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  tahminator: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: undefined,
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: false,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  templater: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "0-dependency Python script to create & use templates",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  "todo-sq": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "A Todo App Integrated with Discord built with Next.js",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  "type-fest": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "A collection of essential TypeScript types",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  ui: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description:
      "Beautifully designed components that you can copy and paste into your apps. Accessible. Customizable. Open Source.",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  "vitest-bug": {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "Vitest Reproducible bug with pnpm",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  wezterm: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "Wezterm config",
    homepageUrl: undefined,
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {},
  },
  videre: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: undefined,
    homepageUrl: "https://videre.tv",
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: [],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {},
    mainBranchProtectionOverrides: {
      requiredStatusChecks: {
        requiredChecks: [],
      },
    },
  },
  fin: {
    bootstrap: false,
    autoInit: false,
    oldName: undefined,
    visibility: "public",
    description: "Finance for the people",
    homepageUrl: "fin.tahmid.io",
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: ["az2924", "manofshad"],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {
      allowRebaseMerge: false,
      allowSquashMerge: true,
    },
    mainBranchProtectionOverrides: {
      pullRequest: {
        requiredApprovingReviewCount: 0,
      },
      requiredStatusChecks: {
        requiredChecks: [
          {
            context: "Backend tests",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Frontend tests",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Test database migrations",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Build staging image",
            integrationId: GITHUB_APP_ID.githubActions,
          },
        ],
      },
    },
  },
  eml: {
    bootstrap: false,
    autoInit: true,
    oldName: undefined,
    visibility: "public",
    description: "Email for the people",
    homepageUrl: "eml.tahmid.io",
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: ["az2924"],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {
      allowRebaseMerge: false,
      allowSquashMerge: true,
    },
    mainBranchProtectionOverrides: {
      pullRequest: {
        requiredApprovingReviewCount: 0,
      },
      requiredStatusChecks: {
        requiredChecks: [
          {
            context: "Backend tests",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Frontend tests",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Test database migrations",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Build staging image",
            integrationId: GITHUB_APP_ID.githubActions,
          },
        ],
      },
    },
  },
  cal: {
    bootstrap: false,
    autoInit: true,
    oldName: undefined,
    visibility: "public",
    description: "Calendar for the people",
    homepageUrl: "cal.tahmid.io",
    monorepo: false,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: ["az2924"],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {
      allowRebaseMerge: false,
      allowSquashMerge: true,
    },
    mainBranchProtectionOverrides: {
      pullRequest: {
        requiredApprovingReviewCount: 0,
      },
      requiredStatusChecks: {
        requiredChecks: [
          {
            context: "Backend tests",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Frontend tests",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Test database migrations",
            integrationId: GITHUB_APP_ID.githubActions,
          },
          {
            context: "Build staging image",
            integrationId: GITHUB_APP_ID.githubActions,
          },
        ],
      },
    },
  },
  forthepeople: {
    bootstrap: false,
    autoInit: true,
    oldName: undefined,
    visibility: "public",
    description: "forthepeople apps monorepo",
    homepageUrl: undefined,
    monorepo: true,
    requireLinearHistory: true,
    requirePullRequest: true,
    collaborators: ["az2924", "manofshad"],
    mainBranchProtectionBypass: [],
    repositorySettingOverrides: {
      allowRebaseMerge: false,
      allowSquashMerge: true,
    },
    mainBranchProtectionOverrides: {
      pullRequest: {
        requiredApprovingReviewCount: 0,
      },
      requiredStatusChecks: {
        requiredChecks: [
          {
            context: "CI result",
            integrationId: GITHUB_APP_ID.githubActions,
          },
        ],
      },
    },
  },
} as const satisfies Record<RepositoryName, GithubRepository>;

export type GithubRepositoryName = keyof typeof REPOSITORIES;
export type { RepositoryRulesetBypassActor };
