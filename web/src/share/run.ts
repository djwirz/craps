/**
 * The run format of ADR 0006 as types. Names are the ones the core and the strategy files use
 * (docs/strategies.md, rules-core crates/craps). The page works out nothing from them (ADR 0004).
 */

export interface Run {
  format: 3;
  rules_version: number;
  /** The core release that made the run. */
  core: string;
  settings: Settings;
  /** The whole strategy, so an old run keeps meaning the same. Null is play by hand (ADR 0009). */
  strategy: Strategy | null;
  seed: string;
  /** Both faces of every roll, in order: "3425" is 3 and 4, then 2 and 5. */
  dice: string;
  /**
   * What was done before the roll with that number (the first roll is 1), in order (ADR 0010).
   */
  overrides: Override[];
}

export interface Settings {
  min_bet: number;
  max_bet: number;
  starting_bankroll: number;
  odds: { four_ten: number; five_nine: number; six_eight: number };
  lay_multiple: number;
  field_pays: "las_vegas" | "pennsylvania";
  barred: 2 | 12;
  place_on_come_out: boolean;
  come_odds_on_come_out: boolean;
  dont_come_odds_on_come_out: boolean;
  /** When a buy or lay bet's commission is paid. */
  commission: "on_bet" | "on_win";
  hardways_on_come_out: boolean;
}

export const BET_KINDS = [
  "pass",
  "dont_pass",
  "pass_odds",
  "dont_pass_odds",
  "come",
  "dont_come",
  "come_odds",
  "dont_come_odds",
  "place",
  "field",
  "buy",
  "lay",
  "hardway",
  "any_seven",
  "any_craps",
  "two",
  "three",
  "eleven",
  "twelve",
] as const;

export type HandAction =
  | {
      action: "set_bet";
      bet: (typeof BET_KINDS)[number];
      number: number | null;
      /** The total wanted on the spot; 0 takes the bet down. */
      amount: number;
    }
  | { action: "refill" }
  /** The strategy's changes were applied here; the core works out what they were. */
  | { action: "strategy" };

export interface Override {
  roll: number;
  actions: HandAction[];
}

export interface Test {
  is?: number;
  at_least?: number;
  at_most?: number;
}

export interface Want {
  spot: "pass" | "dont_pass" | "come" | "dont_come" | "odds" | "place" | "field";
  number?: number;
  on?: "pass" | "dont_pass" | "come" | "dont_come" | "each";
  amount: "full" | { units?: number; chips?: number };
}

export interface Strategy {
  format: 1;
  id: string;
  version: number;
  name: string;
  /** The URLs are data from whoever wrote the run: never make them links. */
  sources: { name: string; url: string }[];
  choices: string[];
  base_minimum?: number;
  counters: Record<string, number>;
  observe: {
    on: {
      total?: number[];
      point?: "on" | "off";
      seven_out?: boolean;
      counter?: Record<string, Test>;
    };
    set: Record<string, { to?: number; add?: number }>;
  }[];
  rules: {
    when: {
      point?: "on" | "off";
      covered?: Test;
      dont_come?: "none" | "waiting" | "numbered";
      counter?: Record<string, Test>;
    };
    want: Want[];
    why: string;
  }[];
}

export const rolls = (run: Run) => run.dice.length / 2;
