/** For tests: a well-formed run. The dice are the Arnold's hand-worked case. */
import type { Run, Strategy } from "./run";

const files = import.meta.glob<Strategy>("../../../strategies/arnold.json", {
  eager: true,
  import: "default",
});

export const sampleRun: Run = {
  format: 3,
  rules_version: 1,
  core: "0.5.0",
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
    commission: "on_bet",
    hardways_on_come_out: true,
  },
  strategy: Object.values(files)[0] ?? null,
  seed: "sample",
  dice: "3366564423455333455634221255112216",
  overrides: [],
};
