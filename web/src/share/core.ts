/** What a saved run says about the rules it was made under (ADR 0006). */
import { rulesVersion } from "../engine/core";
import type { Run } from "./run";

/** Said when a run was made under other rules, so a replay is not taken for the same run. */
export function rulesNote(run: Run, current = rulesVersion()) {
  return run.rules_version === current
    ? null
    : `Made under rules version ${run.rules_version}; this page has version ${current}. A replay here would not be the same run.`;
}
