/** The core's state and its last throw, turned into what the felt draws. Nothing is decided here. */
import type { Call, Roll, Settlement, Table } from "../table/roll";
import type { Bet, Face, HardNumber, PlaceNumber, TableView } from "../view";
import { apply, type BetId, type Capped, newTable, PLAYER, type State } from "./core";
import type { Game } from "./game";
import { betName } from "./names";

export const CHIP_VALUES = [1, 5, 25, 100];

export function toBet({ kind, number }: BetId, chips: number): Bet {
  const n = number as PlaceNumber;
  switch (kind) {
    case "pass":
    case "dont_pass":
    case "field":
      return { spot: kind, chips };
    case "pass_odds":
      return { spot: "odds", on: "pass", chips };
    case "dont_pass_odds":
      return { spot: "odds", on: "dont_pass", chips };
    case "come":
    case "dont_come":
      return number === null ? { spot: kind, chips } : { spot: kind, number: n, chips };
    case "come_odds":
      return { spot: "odds", on: "come", number: n, chips };
    case "dont_come_odds":
      return { spot: "odds", on: "dont_come", number: n, chips };
    case "place":
    case "buy":
    case "lay":
      return { spot: kind, number: n, chips };
    case "hardway":
      return { spot: kind, number: number as HardNumber, chips };
    case "any_seven":
    case "any_craps":
    case "two":
    case "three":
    case "eleven":
    case "twelve":
      return { spot: kind, chips };
  }
}

const sameBet = (a: BetId, b: BetId) => a.kind === b.kind && a.number === b.number;

/** A bet the maximum cut keeps its mark while it stands at the cut amount. */
function withAsked(bet: Bet, id: BetId, amount: number, capped: Capped[]): Bet {
  const cut = capped.find((c) => sameBet(c.bet, id) && c.amount === amount);
  return cut ? { ...bet, asked: cut.asked } : bet;
}

let field: number[] | undefined;

/** The totals the field wins on, asked of the core once, to print on the felt. */
export function fieldNumbers(): number[] {
  if (field) return field;
  let state: State = apply(newTable({}), { type: "join", player: PLAYER }).state;
  state = apply(state, {
    type: "set_bet",
    player: PLAYER,
    bet: { kind: "field", number: null },
    amount: state.settings.min_bet,
    roll_number: 0,
  }).state;
  field = Array.from({ length: 11 }, (_, i) => i + 2).filter((total) => {
    const die1 = Math.min(6, total - 1);
    const thrown = apply(state, {
      type: "roll",
      player: PLAYER,
      die1,
      die2: total - die1,
      roll_number: 0,
    });
    return thrown.settlements.some((s) => s.outcome === "win");
  });
  return field;
}

function call(game: Game): Call | null {
  const roll = game.last?.roll;
  if (!roll) return null;
  if (roll.seven_out) return "seven_out";
  if (roll.point === null && game.state.point !== null) return "point_set";
  if (roll.point !== null && game.state.point === null) return "point_made";
  return null;
}

function told(game: Game): Roll | null {
  const { last } = game;
  if (!last) return null;
  return {
    number: game.rolls.length,
    call: call(game),
    settlements: last.settlements.map((s): Settlement => {
      const bet = toBet(s.bet, s.amount);
      if (s.outcome === "win") {
        return { bet, outcome: "win", paid: s.paid, commission: s.commission };
      }
      if (s.outcome === "moved")
        return { bet, outcome: "moved", to: last.roll.total as PlaceNumber };
      return { bet, outcome: s.outcome };
    }),
  };
}

export function tableOf(game: Game): Table {
  const last = game.rolls.at(-1);
  const view: TableView = {
    point: game.state.point as PlaceNumber | null,
    bets: game.state.bets.map((b) =>
      withAsked(toBet(b.bet, b.amount), b.bet, b.amount, game.capped),
    ),
    dice: last ? [last.die1 as Face, last.die2 as Face] : [3, 4],
    bankroll: game.state.seats[0]?.bankroll ?? 0,
    chipValues: CHIP_VALUES,
    fieldNumbers: fieldNumbers(),
  };
  const { charged } = game;
  return {
    view,
    roll: told(game),
    charged: charged && { name: betName(charged.bet), commission: charged.commission },
  };
}
