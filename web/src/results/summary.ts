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
