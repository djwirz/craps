import type { LoweredBet, Refill } from "./types";

/** The points a run is summed up by. */
export interface Point {
  roll: number;
  chips: number;
}

export interface Summary {
  start: Point;
  /** The first roll that reached the most, and the least. */
  high: Point;
  low: Point;
  end: Point;
}

export function summarize(bankroll: [number, ...number[]]): Summary {
  const start = { roll: 0, chips: bankroll[0] };
  let high = start;
  let low = start;
  let end = start;
  for (const [roll, chips] of bankroll.entries()) {
    end = { roll, chips };
    if (chips > high.chips) high = end;
    if (chips < low.chips) low = end;
  }
  return { start, high, low, end };
}

/** Every chip added, and what the run won or lost without them. */
export function outcome(bankroll: [number, ...number[]], refills: Refill[]) {
  const added = refills.reduce((sum, refill) => sum + refill.chips, 0);
  const { start, end } = summarize(bankroll);
  return { added, net: end.chips - start.chips - added };
}

/** The same lowering counted once, with how often and when it first happened. */
export function groupLowered(lowered: LoweredBet[]) {
  const groups = new Map<string, LoweredBet & { times: number }>();
  for (const entry of lowered) {
    const key = `${entry.bet}|${entry.asked}|${entry.placed}`;
    const group = groups.get(key);
    if (group) group.times += 1;
    else groups.set(key, { ...entry, times: 1 });
  }
  return [...groups.values()];
}
