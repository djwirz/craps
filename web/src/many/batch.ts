/**
 * Many runs, asked of the core a chunk of seeds at a time so there is progress to show. Two
 * strategies get the same seeds, so they meet the same dice. The figures are the core's; nothing
 * here plays or sums a run (ADR 0004).
 */
import {
  type BatchRun,
  type BatchSummary,
  batch,
  batchSummary,
  type Comparison,
  compare,
} from "../engine/core";
import type { Settings, Strategy } from "../share/run";

export const CHUNK = 100;
/** How many of the first runs are drawn. */
export const CURVES = 5;

export interface BatchRequest {
  /** One, or two to compare. */
  strategies: Strategy[];
  settings: Settings;
  /** Throws in a run that does not end early. */
  rolls: number;
  runs: number;
  /** Makes the seeds, so a batch can be repeated. */
  batchSeed: string;
}

export interface Side {
  summary: BatchSummary;
  /** The first runs, with their curves. */
  samples: BatchRun[];
  /** A run whose end is the middle one. */
  middle: BatchRun;
}

export interface BatchResult {
  request: BatchRequest;
  sides: Side[];
  comparison: Comparison | null;
}

export const seedsFor = ({ batchSeed, runs }: BatchRequest) =>
  Array.from({ length: runs }, (_, i) => `${batchSeed}-${i}`);

export function runBatch(
  request: BatchRequest,
  onProgress: (done: number, total: number) => void = () => {},
  chunk = CHUNK,
): BatchResult {
  const { strategies, settings, rolls } = request;
  const seeds = seedsFor(request);
  const total = seeds.length * strategies.length;
  let done = 0;
  onProgress(done, total);

  const lists = strategies.map((strategy) => {
    const runs: BatchRun[] = [];
    for (let from = 0; from < seeds.length; from += chunk) {
      const part = seeds.slice(from, from + chunk);
      const curves = Math.max(0, CURVES - from);
      runs.push(...batch(strategy, { settings, rolls, seeds: part, curves }));
      done += part.length;
      onProgress(done, total);
    }
    return runs;
  });

  const sides = lists.map((runs) => {
    const summary = batchSummary(runs);
    return {
      summary,
      samples: runs.slice(0, CURVES),
      middle: runs.find((run) => run.end === summary.end.median) as BatchRun,
    };
  });
  const [a, b] = lists;
  return { request, sides, comparison: a && b ? compare(a, b) : null };
}

/** Averages a run, in chips. An average is set beside an average, never beside the middle run. */
export function averages({ summary, middle }: Side) {
  const { runs } = summary;
  // Every run of a batch starts with the same chips.
  const start = middle.start;
  return {
    bet: summary.total_bet.total / runs,
    expectedLoss: summary.expected_loss_micro.total / runs / 1_000_000,
    result: summary.end.total / runs - start,
    start,
  };
}
