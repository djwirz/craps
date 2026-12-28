/**
 * One run, as a value. Live play and replay go through the same two steps, `act` and `throwRoll`,
 * so the same dice, settings, strategy and hand actions give the same run (spec §5, invariant 4).
 * Nothing here knows a rule: it asks the core and keeps count.
 */

import type { RunResults } from "../results/types";
import type { HandAction, Override, Run, Settings, Strategy } from "../share/run";
import {
  apply,
  type BetId,
  type Capped,
  CORE_VERSION,
  type Decision,
  decide,
  expectedLoss,
  type Memory,
  newTable,
  observe,
  PLAYER,
  Refused,
  type Roll,
  rulesVersion,
  type Settlement,
  type State,
  startMemory,
  throwDice,
} from "./core";
import { betName } from "./names";

export interface Game {
  seed: string;
  strategy: Strategy | null;
  state: State;
  memory: Memory;
  rolls: Roll[];
  /** What was done, before the roll with that number (the first roll is 1). */
  log: Override[];
  /** The last throw, while nothing newer has replaced it. */
  last: { roll: Roll; settlements: Settlement[] } | null;
  /** What the strategy asked for over the maximum, the last time it was asked (spec §4). */
  capped: Capped[];
  bankroll: [number, ...number[]];
  totalBet: number;
  expectedLoss: number;
  /** All the commission the house has taken, on placing and on wins. */
  commission: number;
  /** The commission the last hand bet cost, until the next throw or another action. */
  charged: { bet: BetId; commission: number } | null;
  refills: RunResults["refills"];
  lowered: RunResults["lowered"];
}

/** The most hand actions before one roll; the run format refuses more. */
export const MAX_ACTIONS = 200;

/** Every chip the player has, in the bankroll or on the table. */
export const chipsHeld = (state: State) =>
  state.bets.reduce((sum, b) => sum + b.amount, state.seats[0]?.bankroll ?? 0);

export const bankrollOf = (game: Game) => game.state.seats[0]?.bankroll ?? 0;

/** The number of the roll to come, counting from 1. */
export const nextRoll = (game: Game) => game.rolls.length + 1;

export function randomSeed() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

export function newGame({
  seed = randomSeed(),
  strategy = null,
  settings = {},
}: {
  seed?: string;
  strategy?: Strategy | null;
  settings?: Partial<Settings>;
} = {}): Game {
  const state = apply(newTable(settings), { type: "join", player: PLAYER }).state;
  return {
    seed,
    strategy,
    state,
    memory: strategy ? startMemory(strategy) : {},
    rolls: [],
    log: [],
    last: null,
    capped: [],
    bankroll: [chipsHeld(state)],
    totalBet: 0,
    expectedLoss: 0,
    commission: 0,
    charged: null,
    refills: [],
    lowered: [],
  };
}

const actionsFor = (game: Game, roll: number) =>
  game.log.find((o) => o.roll === roll)?.actions ?? [];

function logged(game: Game, actions: HandAction[]): Override[] {
  const roll = nextRoll(game);
  const others = game.log.filter((o) => o.roll !== roll);
  return actions.length ? [...others, { roll, actions }] : others;
}

/** Whether the strategy has put anything on this run's table. */
export const strategyHasBet = (game: Game) =>
  game.log.some((o) => o.actions.some((a) => a.action === "strategy"));

/** What the strategy would do now, or null without one. Changes nothing. */
export const suggestion = (game: Game): Decision | null =>
  game.strategy ? decide(game.strategy, game.state, game.memory) : null;

const setBet = (state: State, a: HandAction & { action: "set_bet" }) =>
  apply(state, {
    type: "set_bet",
    player: PLAYER,
    bet: { kind: a.bet, number: a.number },
    amount: a.amount,
    roll_number: state.roll_number,
  });

/**
 * Applies one action. A refused one throws `Refused` and changes nothing. So does the strategy when
 * a bet does not fit: none of that roll's changes are made (spec §5).
 */
export function act(game: Game, action: HandAction): Game {
  const roll = nextRoll(game);
  const done = actionsFor(game, roll);
  if (done.length >= MAX_ACTIONS) throw new Refused("That is a lot of changes. Roll first.");

  if (action.action === "set_bet") {
    const { state, commission } = setBet(game.state, action);
    if (JSON.stringify(state) === JSON.stringify(game.state)) return game;
    const bet = { kind: action.bet, number: action.number };
    return {
      ...game,
      state,
      log: logged(game, [...done, action]),
      commission: game.commission + commission,
      charged: commission ? { bet, commission } : null,
    };
  }

  if (action.action === "refill") {
    const state = apply(game.state, { type: "refill", player: PLAYER }).state;
    const chips = chipsHeld(state) - chipsHeld(game.state);
    if (chips === 0) throw new Refused("The bankroll is already at the starting amount.");
    const before = game.refills.find((r) => r.roll === roll)?.chips ?? 0;
    return {
      ...game,
      state,
      charged: null,
      log: logged(game, [...done, action]),
      refills: [...game.refills.filter((r) => r.roll !== roll), { roll, chips: before + chips }],
    };
  }

  const decision = suggestion(game);
  if (!decision) throw new Refused("There is no strategy to bet for you.");
  if (decision.stop) throw new Refused(decision.stop.reason);
  if (decision.short) throw new Refused("The bankroll does not cover the strategy's bets.");
  let { state, commission } = game;
  for (const step of decision.actions) {
    const result = apply(state, step.action);
    state = result.state;
    commission += result.commission;
  }
  const lowered = decision.capped
    .map((c) => ({ roll, bet: betName(c.bet), asked: c.asked, placed: c.amount }))
    .filter((c) => !game.lowered.some((l) => l.roll === roll && l.bet === c.bet));
  // Asking again with nothing changed adds nothing to the record.
  if (decision.actions.length === 0 && lowered.length === 0) {
    return { ...game, capped: decision.capped };
  }
  return {
    ...game,
    state,
    commission,
    charged: null,
    capped: decision.capped,
    lowered: [...game.lowered, ...lowered],
    log: logged(game, [...done, action]),
  };
}

/** Throws the dice. Faces come from the seed, or from a record being replayed. */
export function throwRoll(game: Game, faces?: [number, number]): Game {
  const [die1, die2] = faces ?? Object.values(throwAsPair(game));
  const result = apply(game.state, {
    type: "roll",
    player: PLAYER,
    die1: die1 as number,
    die2: die2 as number,
    roll_number: game.state.roll_number,
  });
  const roll = result.roll as Roll;
  let { totalBet, expectedLoss: loss } = game;
  for (const s of result.settlements) {
    if (s.outcome !== "win" && s.outcome !== "lose") continue;
    totalBet += s.amount;
    loss += expectedLoss(game.state.settings, s.bet, s.amount);
  }
  return {
    ...game,
    state: result.state,
    // Seen on every roll, whoever placed the bets, so the counts stay true.
    memory: game.strategy ? observe(game.strategy, game.memory, roll) : game.memory,
    rolls: [...game.rolls, roll],
    last: { roll, settlements: result.settlements },
    bankroll: [...game.bankroll, chipsHeld(result.state)],
    totalBet,
    expectedLoss: loss,
    commission: game.commission + result.commission,
    charged: null,
  };
}

function throwAsPair(game: Game): [number, number] {
  const { die1, die2 } = throwDice(game.seed, game.state.roll_number);
  return [die1, die2];
}

/**
 * A whole run with the strategy betting every roll, ending early where it cannot, as the core's
 * batch does (no refill). So a run opened from a batch is the one the batch counted.
 */
export function playOut({
  seed,
  strategy,
  settings,
  rolls,
}: {
  seed: string;
  strategy: Strategy;
  settings: Settings;
  rolls: number;
}): Game {
  let game = newGame({ seed, strategy, settings });
  while (game.rolls.length < rolls) {
    const decision = suggestion(game);
    if (!decision || decision.short || decision.stop) break;
    game = throwRoll(act(game, { action: "strategy" }));
  }
  return game;
}

/**
 * Takes up a strategy. One that has already bet cannot be swapped out of a run, so then the answer
 * is a new run; otherwise the newcomer is shown every roll so far.
 */
export function choose(game: Game, strategy: Strategy): Game {
  if (game.strategy?.id === strategy.id) return game;
  if (strategyHasBet(game)) return newGame({ strategy, settings: game.state.settings });
  let memory = startMemory(strategy);
  for (const roll of game.rolls) memory = observe(strategy, memory, roll);
  return { ...game, strategy, memory, capped: [] };
}

export function results(game: Game): RunResults {
  return {
    bankroll: game.bankroll,
    totalBet: game.totalBet,
    expectedLoss: game.expectedLoss,
    commission: game.commission,
    // Chips added since the last throw are not on the chart yet.
    refills: game.refills.filter((r) => r.roll <= game.rolls.length),
    lowered: game.lowered,
  };
}

export function toRun(game: Game): Run {
  return {
    format: 3,
    rules_version: rulesVersion(),
    core: CORE_VERSION,
    settings: game.state.settings,
    strategy: strategyHasBet(game) ? game.strategy : null,
    seed: game.seed,
    dice: game.rolls.map((r) => `${r.die1}${r.die2}`).join(""),
    overrides: game.log,
  };
}

/** How many rolls are replayed before the page gets a turn to draw. */
const CHUNK = 200;

/** Plays a record again from the start. Throws `Refused` if the rules would not allow it. */
export async function replay(run: Run): Promise<Game> {
  let game = newGame({ seed: run.seed, strategy: run.strategy, settings: run.settings });
  const before = new Map(run.overrides.map((o) => [o.roll, o.actions]));
  const count = run.dice.length / 2;
  for (let n = 1; n <= count + 1; n++) {
    for (const action of before.get(n) ?? []) game = act(game, action);
    if (n <= count) {
      game = throwRoll(game, [Number(run.dice[2 * n - 2]), Number(run.dice[2 * n - 1])]);
    }
    if (n % CHUNK === 0) await new Promise((resolve) => setTimeout(resolve));
  }
  return game;
}
