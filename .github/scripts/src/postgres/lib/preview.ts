const ROLE_TYPE = "postgresql:index/role:Role";

type PreviewStep = {
  op: string;
  newState?: {
    type?: string;
    inputs?: { name?: unknown };
  };
};

/**
 * Names of Postgres roles that `pulumi preview --json` plans to create.
 */
export function createdRoleNames(preview: { steps?: PreviewStep[] }): string[] {
  return (preview.steps ?? []).flatMap((step) =>
    (
      step.op === "create" &&
      step.newState?.type === ROLE_TYPE &&
      typeof step.newState.inputs?.name === "string"
    ) ?
      [step.newState.inputs.name]
    : [],
  );
}
