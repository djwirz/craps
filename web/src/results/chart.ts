/** Where the bankroll line goes, in the SVG's own units. */
export const WIDTH = 340;
export const HEIGHT = 190;
/** The room around the line: chip amounts on the left, "High" above, "Low" and rolls below. */
export const PLOT = { left: 44, right: 332, top: 20, bottom: 154 };

export interface Scale {
  x: (roll: number) => number;
  y: (chips: number) => number;
  /** The roll nearest to a place along the chart. */
  rollAt: (x: number) => number;
}

export function scale(rolls: number, low: number, high: number): Scale {
  const width = PLOT.right - PLOT.left;
  const height = PLOT.bottom - PLOT.top;
  return {
    x: (roll) => PLOT.left + (rolls ? (roll / rolls) * width : 0),
    // A run that never moved is drawn across the middle.
    y: (chips) =>
      high === low ? PLOT.top + height / 2 : PLOT.bottom - ((chips - low) / (high - low)) * height,
    rollAt: (x) => Math.round(Math.min(1, Math.max(0, (x - PLOT.left) / width)) * rolls),
  };
}
