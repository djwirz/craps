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
  "buy",
  "lay",
  "hard_4_10",
  "hard_6_8",
  "any_seven",
  "any_craps",
  "two_twelve",
  "three_eleven",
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
export type TableRules = Pick<
  Settings,
  "field_pays" | "barred" | "commission" | "hardways_on_come_out"
>;

export const DEFAULT_RULES: TableRules = {
  field_pays: "las_vegas",
  barred: 12,
  commission: "on_bet",
  hardways_on_come_out: true,
};

/**
 * A bet as this table has it. The cells below are the defaults, as spec §4 prints them; the few
 * that a setting changes are reworded here.
 */
export function betText(id: BetId, rules: TableRules): BetText {
  const { field_pays, barred, commission, hardways_on_come_out } = rules;
  const bet = BETS[id];
  if (id === "buy" || id === "lay") {
    const off = id === "buy" ? "Off on a come-out. " : "On, on a come-out. ";
    if (commission === "on_bet") return { ...bet, houses: `${off}${bet.houses}` };
    return {
      ...bet,
      edge: "about 1.7% on 4 and 10, 2% on 5 and 9, 2.3% on 6 and 8 on this table",
      houses: `${off}Houses differ: this table takes commission only on a win. Many take it when the bet is made, which raises the edge. It is in whole chips and at least 1, so a small bet costs more.`,
    };
  }
  if (id === "hard_4_10" || id === "hard_6_8") {
    const now = hardways_on_come_out ? "on" : "off";
    return { ...bet, houses: `${bet.houses} This table has them ${now}.` };
  }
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
  buy: {
    name: "Buy 4, 5, 6, 8, 9 or 10",
    wins: "the number before a 7",
    loses: "7",
    pays: "4/10: 2 to 1; 5/9: 3 to 2; 6/8: 6 to 5, less commission",
    edge: "5% of the bet, paid when the bet is made; about 1.7% to 2.3% when taken only on a win",
    houses:
      "Houses differ: many charge commission only on a win, which lowers the edge. It is 5%, in whole chips, rounded down and at least 1, so a small bet costs more: 1 chip on 5 bought is 20%.",
  },
  lay: {
    name: "Lay 4, 5, 6, 8, 9 or 10",
    wins: "7 before the number",
    loses: "the number",
    pays: "4/10: 1 to 2; 5/9: 2 to 3; 6/8: 5 to 6, less commission",
    edge: "4/10: 2.5%; 5/9: about 3.3%; 6/8: about 4.2%, paid when the bet is made; about 1.7% to 2.3% when taken only on a win",
    houses:
      "Houses differ: many charge commission only on a win, which lowers the edge. It is 5% of what the bet would win, in whole chips, rounded down and at least 1, so a small bet costs more.",
  },
  hard_4_10: {
    name: "Hard 4 or 10",
    wins: "the number as a pair",
    loses: "7, or the number any other way",
    pays: "7 to 1",
    edge: "about 11.1%",
    houses: "Houses differ: on a come-out, hardways are on in Las Vegas and off in Atlantic City.",
  },
  hard_6_8: {
    name: "Hard 6 or 8",
    wins: "the number as a pair",
    loses: "7, or the number any other way",
    pays: "9 to 1",
    edge: "about 9.1%",
    houses: "Houses differ: on a come-out, hardways are on in Las Vegas and off in Atlantic City.",
  },
  any_seven: {
    name: "Any seven (one roll)",
    wins: "7",
    loses: "any other total",
    pays: "4 to 1",
    edge: "about 16.7%",
  },
  any_craps: {
    name: "Any craps (one roll)",
    wins: "2, 3 or 12",
    loses: "any other total",
    pays: "7 to 1",
    edge: "about 11.1%",
  },
  two_twelve: {
    name: "2 or 12 (one roll)",
    wins: "the number bet",
    loses: "any other total",
    pays: "30 to 1",
    edge: "about 13.9%",
  },
  three_eleven: {
    name: "3 or 11 (one roll)",
    wins: "the number bet",
    loses: "any other total",
    pays: "15 to 1",
    edge: "about 11.1%",
  },
};
