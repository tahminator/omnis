# omnis

## Postgres

`src/postgres` manages the roles and databases on the shared Postgres server (`db.tahmid.io`, reachable from CI through Tailscale). Pulumi connects as the `postgres` superuser using `POSTGRES_{HOST,PORT,USERNAME,PASSWORD}` from the root `secrets.yaml`.

| File                               | What it defines                                                                        |
| ---------------------------------- | -------------------------------------------------------------------------------------- |
| `src/postgres/roles/inputs.ts`     | `ROLES`: login roles, where their credentials are published (`manifests`, `ciSecrets`) |
| `src/postgres/databases/inputs.ts` | `DATABASES`: each database and its owner (`postgres` or a role in `ROLES`)             |

Databases are protected, so removing an entry fails the deploy instead of dropping the database.

### Passwords

A role's password is the `PG_ROLE_<role>` key in the root `secrets.yaml`, e.g. `PG_ROLE_forthepeople-sa`. A role without one keeps whatever password it already has. Never write these by hand. Use the PR comments:

| Comment                                 | What it does                                                                                                                               |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `/create-postgres-passwords`            | Generates a password for every login role the PR's Pulumi preview creates that has no `PG_ROLE_*` key yet, and commits it to the PR branch |
| `/update-postgres-password name=<role>` | Generates a new password for one existing login role and commits it to the PR branch                                                       |

Both commit as the GitHub App, so CI reruns on the new commit. Passwords are 40 letters and digits, so they need no escaping in URLs.

### Where credentials go

On every deploy, after `pulumi up`:

- **Kubernetes** (`manifests`): CD writes these `stringData` keys into `<directory>/secrets.yaml` in `tahminator/k8s-personal` for each of the role's manifests, then opens and merges a PR there:

  | Key                 | Value                                       |
  | ------------------- | ------------------------------------------- |
  | `POSTGRES_HOST`     | `postgres.infrastructure.svc.cluster.local` |
  | `POSTGRES_PORT`     | `5432`                                      |
  | `POSTGRES_DATABASE` | the manifest's `database`                   |
  | `POSTGRES_USERNAME` | the role name                               |
  | `POSTGRES_PASSWORD` | `PG_ROLE_<role>`                            |

  Only keys whose value differs are written and other keys are left alone, so a failed sync catches up on the next deploy. A missing `secrets.yaml` is created as an encrypted `Secret` named `secretName`; wiring it into the app's kustomization is manual. Apps build their connection string from these keys in the deployment, e.g. `postgres://$(POSTGRES_USERNAME):$(POSTGRES_PASSWORD)@$(POSTGRES_HOST):$(POSTGRES_PORT)/$(POSTGRES_DATABASE)?sslmode=require`.

- **GitHub Actions** (`ciSecrets`): Pulumi publishes `<prefix>_{HOST,PORT,USERNAME,PASSWORD}` on the repository, with the external host, so CI can migrate. If a repository's secrets file already sets one of those names, the same value is skipped and a different value fails the deploy. Moving a name from a secrets file to `ciSecrets` updates the secret in place.

Creating a sops file encrypts it for every recipient in k8s-personal's `.sops.yaml`, so CD imports the public GPG keys of the GitHub users in `SOPS_RECIPIENT_GITHUB_USERS` (`.github/scripts/src/sops/keys.ts`) and fails early if a recipient is still missing.

### Adding a role and database

1. Add the role to `ROLES` with its `manifests` and `ciSecrets`, and the database to `DATABASES` with that role as `owner`.
2. Open the PR and comment `/create-postgres-passwords`.
3. Merge. The deploy creates both and publishes the credentials.

For a forthepeople app, add its database owned by `forthepeople-sa` and its name to that role's `manifests` list. The migration secrets are shared.

### Changing an owner

Changing `owner` in `DATABASES` makes the provider run `REASSIGN OWNED BY <old owner>` inside the database. Postgres refuses that for `postgres`, the bootstrap superuser, so a database owned by `postgres` needs a one-time manual transfer first, run as `postgres` in that database:

```sql
BEGIN;
ALTER DATABASE "<db>" OWNER TO "<role>";
-- repeat for every table, sequence, view and function in the database that postgres owns
ALTER TABLE public."<table>" OWNER TO "<role>";
COMMIT;
```

Then change `owner` in the PR. The deploy's refresh sees the new owner and changes nothing.

### Importing

Set `bootstrap: true` on a role or database that already exists to import it instead of creating it, then set it back to `false` once the import has deployed.
