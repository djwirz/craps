/** Sample runs, chips against roll, on one chart. A few runs, never all of them (spec §6). */
import { HEIGHT, PLOT, scale, WIDTH } from "../results/chart";
import { chips } from "../results/format";

export interface Curve {
  key: string;
  points: number[];
  /** Which strategy's line this is, when two are drawn. */
  side: 0 | 1;
}

export function Curves({
  curves,
  rolls,
  label,
}: {
  curves: Curve[];
  rolls: number;
  label: string;
}) {
  const all = curves.flatMap((curve) => curve.points);
  const low = Math.min(...all);
  const high = Math.max(...all);
  const start = all[0] ?? 0;
  const { x, y } = scale(rolls, low, high);
  const amounts: number[] = [];
  for (const value of [start, high, low]) {
    if (amounts.every((shown) => Math.abs(y(shown) - y(value)) >= 12)) amounts.push(value);
  }

  return (
    <svg className="curves" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label}>
      <line className="start" x1={PLOT.left} x2={PLOT.right} y1={y(start)} y2={y(start)} />
      {amounts.map((value) => (
        <text key={value} className="amount" x={PLOT.left - 6} y={y(value)}>
          {chips(value)}
        </text>
      ))}
      {curves.map(({ key, points, side }) => (
        <g key={key} className={`side-${side}`}>
          <polyline points={points.map((value, roll) => `${x(roll)},${y(value)}`).join(" ")} />
          <circle cx={x(points.length - 1)} cy={y(points.at(-1) ?? start)} r="3" />
        </g>
      ))}
      <text x={PLOT.left} y={HEIGHT - 8}>
        Roll 0
      </text>
      <text className="last" x={PLOT.right} y={HEIGHT - 8}>
        Roll {chips(rolls)}
      </text>
    </svg>
  );
}
