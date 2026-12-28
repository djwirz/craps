/** A made-up run to draw the sheet with. Nobody rolled it, and its totals are made up too. */
import type { RunResults } from "./types";

export const fakeRun: RunResults = {
  bankroll: [
    1000, 1000, 1012, 982, 982, 1006, 1048, 1048, 1036, 1071, 1101, 1041, 1041, 1055, 1092, 1122,
    1110, 1158, 1186, 1116, 1116, 1086, 1098, 1062, 1002, 1002, 1014, 984, 926, 950, 950, 932, 896,
    908, 938, 878, 866, 866, 890, 854, 796, 808, 838, 838, 874, 862, 910, 940, 880, 880, 892, 862,
    826, 784, 796, 826, 808, 850, 842, 800, 812,
  ],
  totalBet: 2650,
  expectedLoss: 37,
};
