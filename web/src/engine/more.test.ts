/** The bets in the More bets sheet, through the page's own steps against the real core. */
import { describe, expect, it } from "vitest";
import { decodeRun, encodeRun } from "../share/codec";
import { BET_KINDS, type Settings } from "../share/run";
import { betKey } from "../table/layout";
import { news } from "../table/roll";
import type { BetId, Kind } from "./core";
import { act, type Game, newGame, replay, results, throwRoll, toRun } from "./game";
import { addChip, takeDown, type Zone } from "./hand";
import { betName } from "./names";
import { tableOf, toBet } from "./view";

const NUMBERED: Partial<Record<Kind, number>> = {
  come_odds: 6,
  dont_come_odds: 6,
  place: 6,
  buy: 4,
  lay: 4,
  hardway: 8,
};
const ids: BetId[] = BET_KINDS.map((kind) => ({ kind, number: NUMBERED[kind] ?? null }));

const tap = (game: Game, zone: Zone, chip: number) => {
  const action = addChip(game.state, zone, chip);
  if ("full" in action) throw new Error("full");
  return act(game, action);
};

/** A run with the point on 6, so that buy bets work. */
const pointOn = (settings: Partial<Settings> = {}) =>
  throwRoll(newGame({ seed: "more", settings }), [3, 3]);

describe("every kind of bet", () => {
  it("has a name and a spot of its own", () => {
    expect(new Set(ids.map(betName)).size).toBe(ids.length);
    expect(new Set(ids.map((id) => betKey(toBet(id, 5)))).size).toBe(ids.length);
    expect(betName({ kind: "hardway", number: 8 })).toBe("Hard 8");
  });

  it("takes a chip from a tap, and gives it back", () => {
    const zones: Zone[] = [
      { at: "buy", number: 5 },
      { at: "lay", number: 10 },
      { at: "hardway", number: 4 },
      { at: "any_seven" },
      { at: "any_craps" },
      { at: "two" },
      { at: "three" },
      { at: "eleven" },
      { at: "twelve" },
    ];
    for (const zone of zones) {
      const up = tap(pointOn(), zone, 25);
      expect(up.state.bets, zone.at).toHaveLength(1);
      const down = takeDown(up.state, zone);
      if (!down) throw new Error("nothing to take down");
      expect(act(up, down).state.bets, zone.at).toHaveLength(0);
    }
  });
});

describe("commission", () => {
  const buy4: Zone = { at: "buy", number: 4 };

  it("leaves the bankroll when the bet is made, and again from a win", () => {
    const placed = tap(pointOn(), buy4, 25);
    expect(results(placed).commission).toBe(1);
    expect(tableOf(placed).view.bankroll).toBe(1000 - 25 - 1);
    expect(news(tableOf(placed))).toBe("Commission 1 paid to the house on Buy 4.");

    const won = throwRoll(placed, [2, 2]);
    // Winnings of 50 less 1, and the bet stays up.
    expect(tableOf(won).view.bankroll).toBe(974 + 50 - 1);
    expect(won.state.bets).toHaveLength(1);
    expect(results(won)).toMatchObject({ commission: 2, totalBet: 25, expectedLoss: 1 });
    expect(news(tableOf(won))).toContain("won 50, paid 1 commission");
  });

  it("is taken only from the win when the table says so", () => {
    const placed = tap(pointOn({ commission: "on_win" }), buy4, 25);
    expect(results(placed).commission).toBe(0);
    expect(tableOf(placed).view.bankroll).toBe(975);
    const won = throwRoll(placed, [2, 2]);
    expect(tableOf(won).view.bankroll).toBe(975 + 50 - 1);
    expect(results(won).commission).toBe(1);
  });

  it("is kept in a saved run, which replays to the same chips", async () => {
    let game = tap(pointOn({ commission: "on_win", hardways_on_come_out: false }), buy4, 25);
    game = tap(game, { at: "twelve" }, 5);
    game = throwRoll(game, [2, 2]);
    const read = await decodeRun(await encodeRun(toRun(game)));
    if (!read.ok) throw new Error(read.reason);
    expect(read.run.settings).toMatchObject({ commission: "on_win", hardways_on_come_out: false });
    expect(results(await replay(read.run))).toEqual(results(game));
  });
});
