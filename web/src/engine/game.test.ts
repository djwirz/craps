/**
 * The page's run, against the real core. The hand-worked dice lists in strategies/tests are the
 * ones the core is tested with, so passing them here also shows this repo's strategy files are the
 * ones the release was made for.
 */
import { describe, expect, it } from "vitest";
import { decodeRun, encodeRun } from "../share/codec";
import type { Strategy } from "../share/run";
import { STRATEGIES } from "../teach/strategies";
import { type BetId, Refused, type State } from "./core";
import {
  act,
  chipsHeld,
  choose,
  type Game,
  newGame,
  replay,
  results,
  suggestion,
  throwRoll,
  toRun,
} from "./game";
import { addChip, takeDown } from "./hand";
import { hasWork } from "./useGame";
import { tableOf } from "./view";

interface Case {
  strategy: string;
  settings: { minimum: number; maximum: number; bankroll: number };
  rolls: {
    bets: Record<string, number>;
    bankroll_at_throw: number;
    dice: [number, number];
    left: Record<string, number>;
    bankroll: number;
    point: number | null;
    counters?: Record<string, number>;
    capped?: Record<string, number>;
    short?: { bet: string; needed: number; bankroll: number };
    added?: number;
  }[];
  next: { bets: Record<string, number>; bankroll_at_throw: number };
}

const cases = import.meta.glob<Case>("../../../strategies/tests/*.json", {
  eager: true,
  import: "default",
});

const strategy = (id: string): Strategy => {
  const found = STRATEGIES.find((s) => s.id === id);
  if (!found) throw new Error(`no strategy ${id}`);
  return found.file;
};

/** A bet as the case files write it: a line bet with a point is named for it. */
function name({ kind, number }: BetId, point: number | null) {
  const line = kind.startsWith("pass") || kind.startsWith("dont_pass");
  const n = number ?? (line ? point : null);
  return n === null ? kind : `${kind}_${n}`;
}
const bets = (state: State) =>
  Object.fromEntries(state.bets.map((b) => [name(b.bet, state.point), b.amount]));

const strategyBets = (game: Game) => {
  const decision = suggestion(game);
  return decision && hasWork(game, decision) ? act(game, { action: "strategy" }) : game;
};

describe("the hand-worked dice lists", () => {
  it("are all here", () => {
    expect(Object.keys(cases)).toHaveLength(7);
  });

  for (const [path, list] of Object.entries(cases)) {
    it(`plays ${path.split("/").pop()}`, () => {
      const { minimum, maximum, bankroll } = list.settings;
      let game = newGame({
        strategy: strategy(list.strategy),
        settings: { min_bet: minimum, max_bet: maximum, starting_bankroll: bankroll },
      });
      for (const [i, expected] of list.rolls.entries()) {
        const at = `roll ${i + 1}`;
        if (expected.short) {
          const short = suggestion(game)?.short;
          expect(short && { ...short, bet: name(short.bet, null) }, at).toEqual(expected.short);
          const before = chipsHeld(game.state);
          game = act(game, { action: "refill" });
          expect(chipsHeld(game.state) - before, at).toBe(expected.added);
        }
        const asked = suggestion(game)?.capped ?? [];
        expect(Object.fromEntries(asked.map((c) => [name(c.bet, null), c.asked])), at).toEqual(
          expected.capped ?? {},
        );
        game = strategyBets(game);
        expect(bets(game.state), at).toEqual(expected.bets);
        expect(game.state.seats[0]?.bankroll, at).toBe(expected.bankroll_at_throw);
        game = throwRoll(game, expected.dice);
        expect(bets(game.state), at).toEqual(expected.left);
        expect(game.state.seats[0]?.bankroll, at).toBe(expected.bankroll);
        expect(game.state.point, at).toBe(expected.point);
        if (expected.counters) expect(game.memory, at).toEqual(expected.counters);
      }
      game = strategyBets(game);
      expect(bets(game.state)).toEqual(list.next.bets);
      expect(game.state.seats[0]?.bankroll).toBe(list.next.bankroll_at_throw);
    });
  }
});

/** Plays on by the strategy, refilling when short, the way full auto with a patient player would. */
function auto(game: Game, rolls: number) {
  let next = game;
  for (let i = 0; i < rolls; i++) {
    if (suggestion(next)?.short) next = act(next, { action: "refill" });
    expect(suggestion(next)?.stop ?? null).toBeNull();
    expect(suggestion(next)?.short ?? null).toBeNull();
    next = throwRoll(strategyBets(next));
  }
  return next;
}

/**
 * Every chip is in the bankroll or on the table; only the house and a refill change the total. So
 * each entry on the chart is the one before it, plus any chips added, plus what the dice did. The
 * five strategies make no buy or lay bet, so there is no commission to count.
 */
function chipsAddUp(game: Game) {
  expect(game.bankroll).toHaveLength(game.rolls.length + 1);
  expect(game.commission).toBe(0);
  let again = newGame({ seed: game.seed, strategy: game.strategy, settings: game.state.settings });
  for (const [i, roll] of game.rolls.entries()) {
    const at = `roll ${i + 1}`;
    for (const action of game.log.find((o) => o.roll === i + 1)?.actions ?? []) {
      again = act(again, action);
    }
    again = throwRoll(again, [roll.die1, roll.die2]);
    const settled = again.last?.settlements ?? [];
    expect(new Set(settled.map((s) => JSON.stringify(s.bet))).size, at).toBe(settled.length);
    const paid = settled.reduce(
      (sum, s) => sum + (s.outcome === "win" ? s.paid : s.outcome === "lose" ? -s.amount : 0),
      0,
    );
    const added = game.refills.find((r) => r.roll === i + 1)?.chips ?? 0;
    expect(game.bankroll[i + 1], at).toBe((game.bankroll[i] ?? 0) + added + paid);
  }
}

describe("each strategy for 200 rolls", () => {
  for (const { id } of STRATEGIES) {
    it(`${id} runs, shares and replays the same`, async () => {
      const game = auto(newGame({ seed: `test-${id}`, strategy: strategy(id) }), 200);
      expect(game.rolls).toHaveLength(200);
      chipsAddUp(game);
      expect(results(game).totalBet).toBeGreaterThan(0);
      expect(results(game).expectedLoss).toBeGreaterThan(0);

      const decoded = await decodeRun(await encodeRun(toRun(game)));
      if (!decoded.ok) throw new Error(decoded.reason);
      const again = await replay(decoded.run);
      expect(results(again)).toEqual(results(game));
      expect(again.state).toEqual(game.state);
      expect(again.memory).toEqual(game.memory);
    });
  }
});

describe("play by hand", () => {
  const tap = (game: Game, at: "pass" | "field" | "come" | "odds", chip: number) => {
    const action = addChip(game.state, { at }, chip);
    if ("full" in action) throw new Error("full");
    return act(game, action);
  };

  it("bets, takes odds, takes down, rolls and replays", async () => {
    let game = newGame({ seed: "hand" });
    game = tap(game, "pass", 5);
    game = tap(game, "pass", 5);
    expect(bets(game.state)).toEqual({ pass: 10 });
    game = throwRoll(game, [3, 3]);
    // The line takes no more once there is a point, so the next chip goes to its odds.
    game = tap(game, "pass", 25);
    expect(bets(game.state)).toEqual({ pass_6: 10, pass_odds_6: 25 });
    game = tap(game, "field", 5);
    const down = takeDown(game.state, { at: "field" });
    if (!down) throw new Error("nothing to take down");
    game = act(game, down);
    game = throwRoll(game, [2, 4]);
    expect(results(game).bankroll).toEqual([1000, 1000, 1040]);
    expect(tableOf(game).roll?.call).toBe("point_made");

    const again = await replay(toRun(game));
    expect(again.state).toEqual(game.state);
    expect(results(again)).toEqual(results(game));
    expect(toRun(game).strategy).toBeNull();
  });

  it("says why a bet cannot be made, and keeps nothing of it", () => {
    const game = newGame();
    expect(() => tap(game, "come", 5)).toThrow(Refused);
    expect(game.log).toEqual([]);
  });

  it("keeps the record short when a spot is tapped again and again", () => {
    let game = newGame();
    for (let i = 0; i < 4; i++) game = tap(game, "pass", 5);
    expect(toRun(game).dice).toBe("");
    expect(bets(game.state)).toEqual({ pass: 20 });
  });
});

describe("changing over", () => {
  it("shows a new strategy the rolls already made", () => {
    let game = newGame({ seed: "watch" });
    for (let i = 0; i < 12; i++) game = throwRoll(game);
    const joined = choose(game, strategy("five-count"));
    let watched = newGame({ seed: "watch", strategy: strategy("five-count") });
    for (let i = 0; i < 12; i++) watched = throwRoll(watched);
    expect(joined.memory).toEqual(watched.memory);
  });

  it("starts a new run rather than swap a strategy that has bet", () => {
    const game = auto(newGame({ strategy: strategy("arnold") }), 3);
    const next = choose(game, strategy("iron-cross"));
    expect(next.rolls).toHaveLength(0);
    expect(next.strategy?.id).toBe("iron-cross");
  });

  it("replays a run where a hand took over from the strategy", async () => {
    let game = auto(newGame({ seed: "mixed", strategy: strategy("three-point-molly") }), 10);
    const field = addChip(game.state, { at: "field" }, 25);
    if ("full" in field) throw new Error("full");
    game = throwRoll(act(game, field));
    game = auto(game, 10);
    const again = await replay(toRun(game));
    expect(again.state).toEqual(game.state);
    expect(results(again)).toEqual(results(game));
  });
});

describe("the maximum and a short bankroll", () => {
  it("marks a cut bet on the felt and in the results", () => {
    let game = newGame({
      strategy: strategy("the-111"),
      settings: { min_bet: 60, starting_bankroll: 5000 },
    });
    game = throwRoll(game, [6, 4]);
    game = throwRoll(strategyBets(game), [3, 3]);
    game = strategyBets(game);
    expect(tableOf(game).view.bets.filter((b) => b.asked === 576)).toHaveLength(2);
    expect(results(game).lowered).toContainEqual({
      roll: 3,
      bet: "Place 6",
      asked: 576,
      placed: 498,
    });
  });

  it("changes nothing when the bets do not fit", () => {
    let game = newGame({ strategy: strategy("the-111"), settings: { starting_bankroll: 50 } });
    game = throwRoll(game, [4, 4]);
    expect(suggestion(game)?.short?.needed).toBe(110);
    expect(() => act(game, { action: "strategy" })).toThrow(Refused);
  });
});

describe("a run that the rules refuse", () => {
  it("is refused whole", async () => {
    const run = toRun(newGame());
    const bad = {
      ...run,
      overrides: [
        {
          roll: 1,
          actions: [{ action: "set_bet" as const, bet: "come" as const, number: null, amount: 5 }],
        },
      ],
    };
    await expect(replay(bad)).rejects.toThrow(Refused);
  });
});
