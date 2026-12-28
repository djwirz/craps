/** Where the core plugs in. Only it can turn a run into results (ADR 0004, ADR 0006). */
import type { RunResults } from "../results/types";
import type { Run } from "./run";

/** The rules this page was written against. */
export const RULES_VERSION = 1;

export interface RunCore {
  rulesVersion: number;
  replay(run: Run): Promise<RunResults>;
}

/** None yet: an opened run can be kept and passed on, not replayed. */
export const core: RunCore | null = null;

/** Said when a run was made under other rules, so a replay is not taken for the same run. */
export function rulesNote(run: Run, rulesVersion = core?.rulesVersion ?? RULES_VERSION) {
  return run.rules_version === rulesVersion
    ? null
    : `Made under rules version ${run.rules_version}; this page has version ${rulesVersion}. A replay here would not be the same run.`;
}
