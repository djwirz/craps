/**
 * What How to play prints: the bet table of docs/spec.md §4, cell for cell. It is text to read,
 * not rules (ADR 0004); teach.test.tsx fails if it and the spec drift apart.
 */
import type { Settings } from "../share/run";
export const BET_IDS = [
  "pass",
  "come",
  "dont_pass",
  "dont_come",
  "odds",
  "odds_laid",
  "place_4_10",
  "place_5_9",
  "place_6_8",
  "field",
] as const;
export type BetId = (typeof BET_IDS)[number];

export interface BetText {
  name: string;
  wins: string;
  loses: string;
  pays: string;
  edge: string;
  /** Where houses differ, said next to the bet (ADR 0007). */
  houses?: string;
}

const BARRED = "Houses differ: 12 is the common number to push; a few places bar 2 instead.";

/** The rules a person can change, as far as the words about a bet depend on them. */
export type TableRules = Pick<Settings, "field_pays" | "barred">;

export const DEFAULT_RULES: TableRules = { field_pays: "las_vegas", barred: 12 };

/**
 * A bet as this table has it. The cells below are the defaults, as spec §4 prints them; the few
 * that a setting changes are reworded here.
 */
export function betText(id: BetId, { field_pays, barred }: TableRules): BetText {
  const bet = BETS[id];
  if (id === "dont_pass" || id === "dont_come") {
    const said = { ...bet, houses: `${BARRED} This table pushes on ${barred}.` };
    if (barred === 12) return said;
    const pays = "1 to 1; 2 pushes";
    if (id === "dont_come") return { ...said, pays };
    return { ...said, pays, wins: "3 or 12 on the come-out, or 7 before the point" };
  }
  if (id !== "field") return bet;
  if (field_pays === "pennsylvania") {
    return {
      ...bet,
      pays: "1 to 1; 2 and 12 pay 2 to 1",
      edge: "about 5.6% on this table (about 2.8% with the Las Vegas pays)",
      houses:
        "Houses differ: this table has the Pennsylvania pays. Las Vegas pays 3 to 1 on 12, which about halves the edge.",
    };
  }
  return bet;
}

export const BETS: Record<BetId, BetText> = {
  pass: {
    name: "Pass",
    wins: "7 or 11 on the come-out, or the point before a 7",
    loses: "2, 3, 12 on the come-out, or 7 before the point",
    pays: "1 to 1",
    edge: "about 1.4%",
  },
  come: {
    name: "Come",
    wins: "as Pass, from the next roll",
    loses: "as Pass",
    pays: "1 to 1",
    edge: "about 1.4%",
  },
  dont_pass: {
    name: "Don't pass",
    wins: "2 or 3 on the come-out, or 7 before the point",
    loses: "7 or 11 on the come-out, or the point before a 7",
    pays: "1 to 1; 12 pushes",
    edge: "about 1.4%",
    houses: BARRED,
  },
  dont_come: {
    name: "Don't come",
    wins: "as Don't pass, from the next roll",
    loses: "as Don't pass",
    pays: "1 to 1; 12 pushes",
    edge: "about 1.4%",
    houses: BARRED,
  },
  odds: {
    name: "Odds on Pass or Come",
    wins: "with its flat bet",
    loses: "with its flat bet",
    pays: "4/10: 2 to 1; 5/9: 3 to 2; 6/8: 6 to 5",
    edge: "none",
    houses:
      "Houses differ on the most you can take. Here: 3 times the flat bet on 4 and 10, 4 times on 5 and 9, 5 times on 6 and 8.",
  },
  odds_laid: {
    name: "Odds laid on Don't pass or Don't come",
    wins: "with its flat bet",
    loses: "with its flat bet",
    pays: "4/10: 1 to 2; 5/9: 2 to 3; 6/8: 5 to 6",
    edge: "none",
    houses: "The most you can lay here is 6 times the flat bet.",
  },
  place_4_10: {
    name: "Place 4 or 10",
    wins: "the number before a 7",
    loses: "7",
    pays: "9 to 5",
    edge: "about 6.7%",
  },
  place_5_9: {
    name: "Place 5 or 9",
    wins: "the number before a 7",
    loses: "7",
    pays: "7 to 5",
    edge: "4%",
  },
  place_6_8: {
    name: "Place 6 or 8",
    wins: "the number before a 7",
    loses: "7",
    pays: "7 to 6",
    edge: "about 1.5%",
  },
  field: {
    name: "Field (one roll)",
    wins: "2, 3, 4, 9, 10, 11, 12",
    loses: "5, 6, 7, 8",
    pays: "1 to 1; 2 pays 2 to 1; 12 pays 3 to 1",
    edge: "about 2.8% (about 5.6% on the Pennsylvania setting)",
    houses:
      "Houses differ: these are the Las Vegas pays. Pennsylvania pays 2 to 1 on both 2 and 12, which about doubles the edge.",
  },
};
