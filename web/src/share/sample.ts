/** A made-up run to try saving and sharing with. No core played it, and it says so. */
import type { Run, Strategy } from "./run";

const files = import.meta.glob<Strategy>("../../../strategies/arnold.json", {
  eager: true,
  import: "default",
});

/** The core release a run names when no core made it. */
export const NO_CORE = "0.0.0";

export const isSample = (run: Run) => run.core === NO_CORE;

export const sampleRun: Run = {
  format: 1,
  rules_version: 1,
  core: NO_CORE,
  settings: {
    min_bet: 5,
    max_bet: 500,
    starting_bankroll: 1000,
    odds: { four_ten: 3, five_nine: 4, six_eight: 5 },
    lay_multiple: 6,
    field_pays: "las_vegas",
    barred: 12,
    place_on_come_out: false,
    come_odds_on_come_out: false,
    dont_come_odds_on_come_out: true,
  },
  strategy: Object.values(files)[0] ?? null,
  seed: "sample",
  // The dice of the Arnold's hand-worked case (strategies/tests/arnold.json).
  dice: "3366564423455333455634221255112216",
  overrides: [],
};
