/**
 * The five strategies as the picker shows them. Names, reasons, our choices and sources come from
 * strategies/*.json (ADR 0005). Only what those files do not say is written here.
 */
import { BET_IDS, type BetId } from "./bets";

interface Want {
  spot: "pass" | "dont_pass" | "come" | "dont_come" | "odds" | "place" | "field";
  number?: number;
  amount: "full" | { units?: number; chips?: number };
}

interface StrategyFile {
  id: string;
  name: string;
  sources: { name: string; url: string }[];
  choices: string[];
  rules: { want: Want[]; why: string }[];
}

const files = import.meta.glob<StrategyFile>("../../../strategies/*.json", {
  eager: true,
  import: "default",
});

/** One plain line each. The files' reasons say what to bet, not what the system is. */
const SUMMARIES: Record<string, string> = {
  arnold: "Bet against one number, then keep adding Come bets until that number rolls.",
  "three-point-molly": "Keep up to three numbers working, with full odds on each.",
  "iron-cross": "With a point on, win something on every total but 7.",
  "the-111": "Big Place bets that are raised and pulled back as 5, 6, 8 and 9 hit.",
  "five-count": "Decides when to bet, not what: sit out until a shooter has lasted five counts.",
};

/** Said before a strategy runs (docs/strategies.md, "Do they work at this table?"). */
const WARNINGS: Record<string, string> = {
  "the-111":
    "High risk: it has far more on the table than the others. In a rough simulation at a minimum of 5, starting with 1000 chips, about one session in four could not cover a bet before 200 rolls, which pauses the run.",
};

const ORDER = ["arnold", "three-point-molly", "iron-cross", "the-111", "five-count"];

const PLACE_BET: Record<number, BetId> = {
  4: "place_4_10",
  5: "place_5_9",
  6: "place_6_8",
  8: "place_6_8",
  9: "place_5_9",
  10: "place_4_10",
};

/** The bets a strategy's rules ever put chips on, in the order How to play lists them. */
function betsUsed(file: StrategyFile): BetId[] {
  const used = new Set<BetId>();
  for (const want of file.rules.flatMap((rule) => rule.want)) {
    if (want.amount !== "full" && want.amount.units === 0) continue;
    if (want.amount !== "full" && want.amount.chips === 0) continue;
    if (want.spot === "place") {
      const bet = PLACE_BET[want.number ?? 0];
      if (bet) used.add(bet);
    } else {
      // The five take odds only on Pass and Come; none lays them.
      used.add(want.spot);
    }
  }
  return BET_IDS.filter((id) => used.has(id));
}

export interface Strategy {
  id: string;
  name: string;
  summary: string;
  warning?: string;
  reasons: string[];
  bets: BetId[];
  choices: string[];
  sources: string[];
}

export const STRATEGIES: Strategy[] = Object.values(files)
  .sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id))
  .map((file) => ({
    id: file.id,
    name: file.name,
    summary: SUMMARIES[file.id] ?? "",
    warning: WARNINGS[file.id],
    reasons: file.rules.map((rule) => rule.why),
    bets: betsUsed(file),
    choices: file.choices,
    // Names only: some sources carry casino adverts, and the page links to no real-money gambling.
    sources: file.sources.map((source) => source.name),
  }));
