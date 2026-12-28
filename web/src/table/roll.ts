/**
 * What a throw did, as the page is told it. The core fills this later: the page works out no
 * outcome and no rule, it only words and draws what it is given (ADR 0004).
 */
import type { Bet, PlaceNumber, TableView } from "../view";
import { betKey } from "./layout";

/** What the throw meant for the table. */
export type Call = "point_set" | "point_made" | "seven_out" | "natural" | "craps";

export type Settlement = {
  /** The bet as it stood when the dice were thrown. */
  bet: Bet;
} & (
  | { outcome: "win"; paid: number }
  /** `returned` is a stake given back with nothing won or lost. */
  | { outcome: "lose" | "push" | "returned" }
  /** A travelling Come or Don't come bet going to its number. */
  | { outcome: "moved"; to: PlaceNumber }
);

export interface Roll {
  /** Tells one throw from the next. */
  number: number;
  call: Call | null;
  settlements: Settlement[];
}

export interface Table {
  /** The table as it now stands, with the dice as they lie. */
  view: TableView;
  /** The throw that led here; null before the first. */
  roll: Roll | null;
}

export type Tone = "win" | "lose" | "plain";

/** The words written on the felt for one settlement. A sign or a word, never colour alone. */
export function mark(s: Settlement): { tone: Tone; text: string } {
  switch (s.outcome) {
    case "win":
      return { tone: "win", text: `+${s.paid}` };
    case "lose":
      return { tone: "lose", text: `−${s.bet.chips}` };
    case "moved":
      return { tone: "plain", text: `to ${s.to}` };
    case "push":
      return { tone: "plain", text: "push" };
    case "returned":
      return { tone: "plain", text: "back" };
  }
}

/** The line under the felt. */
export function news({ view, roll }: Table): string {
  if (!roll) return "Tap Roll, or flick the dice up.";
  const total = view.dice[0] + view.dice[1];
  const calls: Record<Call, string> = {
    point_set: `the point is ${view.point}`,
    point_made: "point made",
    seven_out: "seven out",
    natural: "a natural",
    craps: "craps",
  };
  let won = 0;
  let lost = 0;
  for (const s of roll.settlements) {
    if (s.outcome === "win") won += s.paid;
    if (s.outcome === "lose") lost += s.bet.chips;
  }
  const money = [won ? `won ${won}` : "", lost ? `lost ${lost}` : ""].filter(Boolean).join(", ");
  const head = roll.call ? `Rolled ${total}: ${calls[roll.call]}.` : `Rolled ${total}.`;
  return `${head} ${money ? `You ${money}.` : "Nothing won or lost."}`;
}

/** A chip on its way off the felt: to the house, or back to you. */
export interface Leaving {
  bet: Bet;
  amount: number;
  to: "house" | "you";
}

/**
 * Which chips leave. A stake goes with them only if the new table no longer has the bet, so this
 * needs no rule about which bets stay up.
 */
export function leaving({ view, roll }: Table): Leaving[] {
  const standing = new Set(view.bets.map(betKey));
  return (roll?.settlements ?? []).flatMap((s): Leaving[] => {
    const { bet } = s;
    const down = !standing.has(betKey(bet));
    switch (s.outcome) {
      case "lose":
        return [{ bet, amount: bet.chips, to: "house" }];
      case "win": {
        const winnings: Leaving = { bet, amount: s.paid, to: "you" };
        return down ? [{ bet, amount: bet.chips, to: "you" }, winnings] : [winnings];
      }
      case "returned":
        return down ? [{ bet, amount: bet.chips, to: "you" }] : [];
      default:
        return [];
    }
  });
}

/** Where each travelling bet came from, by the key of the spot it went to. */
export function arrivals({ roll }: Table): Map<string, Bet> {
  const from = new Map<string, Bet>();
  for (const s of roll?.settlements ?? []) {
    if (s.outcome !== "moved") continue;
    const { spot } = s.bet;
    if (spot === "come" || spot === "dont_come") {
      from.set(betKey({ spot, number: s.to, chips: s.bet.chips }), s.bet);
    }
  }
  return from;
}
