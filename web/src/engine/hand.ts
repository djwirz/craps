/**
 * A tap on the felt, turned into a hand action. What a spot takes comes from the core's
 * `spot_options`; this only picks which of a zone's bets the chip goes to.
 */
import type { HandAction } from "../share/run";
import type { OneRoll } from "../view";
import { type BetId, type Kind, type State, spotOptions } from "./core";

/** A place on the felt that can be tapped. */
export type Zone =
  | { at: "pass" | "dont_pass" | "odds" | "come" | "dont_come" | "field" }
  | { at: OneRoll }
  | {
      at: "place" | "buy" | "lay" | "hardway" | "come_number" | "dont_come_number";
      number: number;
    };

/** The bets a zone stands for, the flat bet before its odds. */
function betsAt(zone: Zone): BetId[] {
  const bet = (kind: Kind, number: number | null = null) => ({ kind, number });
  switch (zone.at) {
    case "pass":
      return [bet("pass"), bet("pass_odds")];
    case "dont_pass":
      return [bet("dont_pass"), bet("dont_pass_odds")];
    case "odds":
      return [bet("pass_odds")];
    case "come":
    case "dont_come":
    case "field":
    case "any_seven":
    case "any_craps":
    case "two":
    case "three":
    case "eleven":
    case "twelve":
      return [bet(zone.at)];
    case "place":
    case "buy":
    case "lay":
    case "hardway":
      return [bet(zone.at, zone.number)];
    case "come_number":
      return [bet("come_odds", zone.number)];
    case "dont_come_number":
      return [bet("dont_come_odds", zone.number)];
  }
}

const action = (bet: BetId, amount: number): HandAction => ({
  action: "set_bet",
  bet: bet.kind,
  number: bet.number,
  amount,
});

/** The chip added to the first bet that will take more, fitted to the core's step and limits. */
export function addChip(state: State, zone: Zone, chip: number): HandAction | { full: true } {
  const bets = betsAt(zone).map((bet) => ({ bet, options: spotOptions(state, bet) }));
  for (const { bet, options } of bets) {
    const { amount, step, low, high } = options;
    if (low === null || high === null || amount >= high) continue;
    const wanted = Math.ceil(Math.max(low, amount + chip) / step) * step;
    return action(bet, Math.min(high, wanted));
  }
  const up = bets.find((b) => b.options.high !== null);
  if (up) return { full: true };
  // Nothing takes more now. Asking anyway gets the core's reason.
  const first = bets[0] as (typeof bets)[number];
  return action(first.bet, first.options.amount + chip);
}

/** Takes down the zone's odds, then its flat bet. Null if there is nothing there. */
export function takeDown(state: State, zone: Zone): HandAction | null {
  const up = betsAt(zone)
    .reverse()
    .find((bet) => spotOptions(state, bet).amount > 0);
  return up ? action(up, 0) : null;
}
