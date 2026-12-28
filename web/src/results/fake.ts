/** A made-up run to draw the sheet with. Nobody rolled it, and its totals are made up too. */
import type { RunResults } from "./types";

export const fakeRun: RunResults = {
  bankroll: [
    1000, 1000, 1012, 982, 982, 1006, 1048, 1048, 1036, 1071, 1101, 1041, 1041, 1055, 1092, 1122,
    1110, 1158, 1186, 1116, 1116, 1086, 1098, 1062, 1002, 1002, 1014, 984, 926, 950, 950, 900, 840,
    852, 760, 680, 692, 590, 500, 512, 400, 310, 322, 210, 140, 60, 1060, 1072, 1010, 1022, 960,
    972, 1004, 930, 880, 892, 826, 860, 872, 812,
  ],
  totalBet: 14200,
  expectedLoss: 196,
  refills: [{ roll: 46, chips: 1000 }],
  lowered: [{ roll: 23, bet: "Place 6", asked: 600, placed: 498 }],
};
