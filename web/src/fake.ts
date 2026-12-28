/** A made-up table with a chip on every kind of spot, and scripted throws from it. Not rules. */
import { useState } from "react";
import type { Table } from "./table/roll";
import type { Bet, TableView } from "./view";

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

/** The sample's bets that are still up after some of them have gone, plus any new ones. */
function bets(view: TableView, gone: string[], added: Bet[] = []): Bet[] {
  const name = (b: Bet) =>
    [b.spot, "on" in b ? b.on : "", "number" in b ? b.number : ""].filter(Boolean).join(" ");
  return [...view.bets.filter((b) => !gone.includes(name(b))), ...added];
}

const first: TableView = {
  ...sample,
  dice: [5, 3],
  bankroll: 877,
  bets: bets(
    sample,
    ["field", "come", "come 8", "odds come 8", "dont_come"],
    [
      { spot: "come", number: 8, chips: 5 },
      { spot: "dont_come", number: 8, chips: 15 },
    ],
  ),
};
const second: TableView = {
  ...first,
  dice: [4, 2],
  point: null,
  bankroll: 1011,
  bets: bets(first, ["odds pass", "dont_pass", "odds dont_pass"]),
};
// After this throw the strategy asks for 600 on the 8, and the table books its maximum.
const third: TableView = {
  ...second,
  dice: [3, 2],
  point: 5,
  bankroll: 513,
  bets: bets(second, [], [{ spot: "place", number: 8, chips: 498, asked: 600 }]),
};
const fourth: TableView = {
  ...third,
  dice: [6, 2],
  bankroll: 1104,
  bets: bets(third, ["come 8", "dont_come 8"]),
};
const fifth: TableView = { ...fourth, dice: [4, 3], point: null, bankroll: 1204, bets: [] };

/** Five made-up throws from the sample table, written out by hand: the page settles nothing. */
export const script: [Table, ...Table[]] = [
  { view: sample, roll: null },
  {
    view: first,
    roll: {
      number: 1,
      call: null,
      settlements: [
        { bet: { spot: "field", chips: 5 }, outcome: "lose" },
        { bet: { spot: "come", number: 8, chips: 5 }, outcome: "win", paid: 5 },
        { bet: { spot: "odds", on: "come", number: 8, chips: 25 }, outcome: "win", paid: 30 },
        { bet: { spot: "come", chips: 5 }, outcome: "moved", to: 8 },
        { bet: { spot: "dont_come", chips: 15 }, outcome: "moved", to: 8 },
      ],
    },
  },
  {
    view: second,
    roll: {
      number: 2,
      call: "point_made",
      settlements: [
        { bet: { spot: "pass", chips: 10 }, outcome: "win", paid: 10 },
        { bet: { spot: "odds", on: "pass", chips: 50 }, outcome: "win", paid: 60 },
        { bet: { spot: "dont_pass", chips: 10 }, outcome: "lose" },
        { bet: { spot: "odds", on: "dont_pass", chips: 30 }, outcome: "lose" },
        { bet: { spot: "place", number: 6, chips: 12 }, outcome: "win", paid: 14 },
      ],
    },
  },
  { view: third, roll: { number: 3, call: "point_set", settlements: [] } },
  {
    view: fourth,
    roll: {
      number: 4,
      call: null,
      settlements: [
        { bet: { spot: "place", number: 8, chips: 498 }, outcome: "win", paid: 581 },
        { bet: { spot: "come", number: 8, chips: 5 }, outcome: "win", paid: 5 },
        { bet: { spot: "dont_come", number: 8, chips: 15 }, outcome: "lose" },
      ],
    },
  },
  {
    view: fifth,
    roll: {
      number: 5,
      call: "seven_out",
      settlements: [
        { bet: { spot: "pass", chips: 10 }, outcome: "lose" },
        { bet: { spot: "dont_come", number: 4, chips: 20 }, outcome: "win", paid: 20 },
        { bet: { spot: "odds", on: "dont_come", number: 4, chips: 40 }, outcome: "win", paid: 20 },
        { bet: { spot: "place", number: 5, chips: 10 }, outcome: "lose" },
        { bet: { spot: "place", number: 6, chips: 12 }, outcome: "lose" },
        { bet: { spot: "place", number: 8, chips: 498 }, outcome: "lose" },
        { bet: { spot: "place", number: 9, chips: 10 }, outcome: "lose" },
      ],
    },
  },
];

/** Steps through the script, and goes back to its start after the last throw. */
export function useScript(): { table: Table; next: () => void; over: boolean } {
  const [at, setAt] = useState(0);
  return {
    table: script[at] ?? script[0],
    next: () => setAt((i) => (i + 1) % script.length),
    over: at === script.length - 1,
  };
}
