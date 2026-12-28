/** A made-up table with a chip on every kind of spot. Not a game in progress, and not rules. */
import type { TableView } from "./view";

export const sample: TableView = {
  point: 6,
  bets: [
    { spot: "pass", chips: 10 },
    { spot: "odds", on: "pass", chips: 50 },
    { spot: "dont_pass", chips: 10 },
    { spot: "odds", on: "dont_pass", chips: 30 },
    { spot: "come", chips: 5 },
    { spot: "come", number: 8, chips: 5 },
    { spot: "odds", on: "come", number: 8, chips: 25 },
    { spot: "dont_come", chips: 15 },
    { spot: "dont_come", number: 4, chips: 20 },
    { spot: "odds", on: "dont_come", number: 4, chips: 40 },
    { spot: "place", number: 5, chips: 10 },
    { spot: "place", number: 6, chips: 12 },
    { spot: "place", number: 9, chips: 10 },
    { spot: "field", chips: 5 },
  ],
  dice: [2, 4],
  bankroll: 812,
  chipValues: [1, 5, 25, 100],
  fieldNumbers: [2, 3, 4, 9, 10, 11, 12],
};
