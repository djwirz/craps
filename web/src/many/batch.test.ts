/**
 * The batch against the page. A run opened from a batch is played again by the page's own loop, so
 * the two have to agree bet for bet (the same seed is the same dice).
 */
import { describe, expect, it } from "vitest";
import { type BatchRun, batch, newTable } from "../engine/core";
import { playOut, results, toRun } from "../engine/game";
import { decodeRun, encodeRun } from "../share/codec";
import { STRATEGIES } from "../teach/strategies";
import { averages, type BatchRequest, runBatch, seedsFor } from "./batch";

const settings = () => newTable({}).settings;
const file = (id: string) => {
  const found = STRATEGIES.find((s) => s.id === id);
  if (!found) throw new Error(`no strategy ${id}`);
  return found.file;
};
const ids = STRATEGIES.map((s) => s.id);

function agrees(id: string, record: BatchRun, rolls: number) {
  const game = playOut({
    seed: record.seed,
    strategy: file(id),
    settings: settings(),
    rolls,
  });
  const run = results(game);
  expect(game.rolls.length, record.seed).toBe(record.rolls);
  expect(run.bankroll, record.seed).toHaveLength(record.rolls + 1);
  expect(run.bankroll[0]).toBe(record.start);
  expect(run.bankroll.at(-1)).toBe(record.end);
  expect(Math.max(...run.bankroll)).toBe(record.high);
  expect(Math.min(...run.bankroll)).toBe(record.low);
  expect(run.totalBet).toBe(record.total_bet);
  expect(run.expectedLoss).toBeCloseTo(record.expected_loss_micro / 1_000_000, 3);
  if (record.curve) expect(run.bankroll).toEqual(record.curve);
  return game;
}

describe("a run from a batch and the same seed in the page", () => {
  it.each(ids)("agree for %s", (id) => {
    const seeds = Array.from({ length: 12 }, (_, i) => `agree-${i}`);
    const runs = batch(file(id), { settings: settings(), rolls: 200, seeds, curves: 3 });
    for (const record of runs) agrees(id, record, 200);
  });

  it("agree when a run runs short", () => {
    const seeds = Array.from({ length: 60 }, (_, i) => `short-${i}`);
    const runs = batch(file("the-111"), { settings: settings(), rolls: 200, seeds, curves: 60 });
    const short = runs.filter((run) => run.ended === "short");
    expect(short.length).toBeGreaterThan(0);
    for (const record of short) agrees("the-111", record, 200);
  });

  it("can be saved and read back", async () => {
    const game = playOut({
      seed: "keep-1",
      strategy: file("iron-cross"),
      settings: settings(),
      rolls: 50,
    });
    const run = toRun(game);
    expect(await decodeRun(await encodeRun(run))).toEqual({ ok: true, run });
  });
});

describe("a batch", () => {
  const request = (over: Partial<BatchRequest> = {}): BatchRequest => ({
    strategies: [file("arnold")],
    settings: settings(),
    rolls: 60,
    runs: 25,
    batchSeed: "batch",
    ...over,
  });

  it("is the same in chunks as whole, and says how far it has got", () => {
    const said: number[] = [];
    const chunked = runBatch(request(), (done) => said.push(done), 4);
    expect(chunked).toEqual(runBatch(request(), undefined, 1000));
    expect(said).toEqual([0, 4, 8, 12, 16, 20, 24, 25]);
    expect(chunked.sides[0]?.samples).toHaveLength(5);
    expect(chunked.sides[0]?.samples.every((run) => run.curve?.length === run.rolls + 1)).toBe(
      true,
    );
    expect(chunked.comparison).toBeNull();
  });

  it("takes the middle run and the averages from the core's figures", () => {
    const [side] = runBatch(request()).sides;
    if (!side) throw new Error("no side");
    expect(side.middle.end).toBe(side.summary.end.median);
    const runs = batch(file("arnold"), {
      settings: settings(),
      rolls: 60,
      seeds: seedsFor(request()),
      curves: 0,
    });
    const mean = runs.reduce((sum, run) => sum + run.end - run.start, 0) / runs.length;
    expect(averages(side).result).toBeCloseTo(mean, 9);
  });

  it("gives two strategies the same dice", () => {
    const said: [number, number][] = [];
    const result = runBatch(
      request({ strategies: [file("arnold"), file("iron-cross")] }),
      (done, total) => said.push([done, total]),
    );
    const [a, b] = result.sides;
    expect(a?.samples.map((r) => r.seed)).toEqual(b?.samples.map((r) => r.seed));
    expect(said.at(-1)).toEqual([50, 50]);
    const c = result.comparison;
    expect((c?.a_ahead ?? 0) + (c?.b_ahead ?? 0) + (c?.level ?? 0)).toBe(25);
  });
});
