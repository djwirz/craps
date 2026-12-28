/** Bankroll against roll, as one local SVG line. Touch or hover it to read any roll. */
import { type PointerEvent, useState } from "react";
import { HEIGHT, PLOT, scale, WIDTH } from "./chart";
import { chips } from "./format";
import { summarize } from "./summary";
import type { Refill } from "./types";

export function BankrollChart({
  bankroll,
  refills,
}: {
  bankroll: [number, ...number[]];
  refills: Refill[];
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const { start, high, low, end } = summarize(bankroll);
  const { x, y, rollAt } = scale(end.roll, low.chips, high.chips);
  // The line breaks where chips were added, so that the jump does not look like a win.
  const breaks = [0, ...refills.map((refill) => refill.roll), bankroll.length];
  const lines = breaks.slice(0, -1).map((from, i) => ({
    from,
    points: bankroll
      .slice(from, breaks[i + 1])
      .map((value, roll) => `${x(from + roll)},${y(value)}`)
      .join(" "),
  }));
  const at = picked === null ? undefined : bankroll[picked];

  // Amounts down the side: start first, then high and low where they don't sit on another.
  const amounts: number[] = [];
  for (const p of [start, high, low]) {
    if (amounts.every((shown) => Math.abs(y(shown) - y(p.chips)) >= 12)) amounts.push(p.chips);
  }
  /** Keeps a word over a point from running off either side. */
  const inside = (px: number) => Math.min(PLOT.right - 12, Math.max(PLOT.left + 12, px));

  const pick = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setPicked(rollAt(((event.clientX - box.left) / box.width) * WIDTH));
  };

  return (
    <figure className="bankroll-chart">
      <figcaption>
        {picked === null || at === undefined
          ? "Bankroll by roll"
          : `Roll ${picked}: ${chips(at)} chips`}
      </figcaption>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Bankroll over ${end.roll} rolls: start ${chips(start.chips)}, high ${chips(high.chips)}, low ${chips(low.chips)}, end ${chips(end.chips)}.`}
        onPointerDown={pick}
        onPointerMove={pick}
        onPointerLeave={() => setPicked(null)}
      >
        <line
          className="start"
          x1={PLOT.left}
          x2={PLOT.right}
          y1={y(start.chips)}
          y2={y(start.chips)}
        />
        {amounts.map((value) => (
          <text key={value} className="amount" x={PLOT.left - 6} y={y(value)}>
            {chips(value)}
          </text>
        ))}
        {refills.map((refill) => (
          <line
            key={refill.roll}
            className="refill"
            x1={x(refill.roll)}
            x2={x(refill.roll)}
            y1={PLOT.top}
            y2={PLOT.bottom}
          />
        ))}
        {lines.map(({ from, points }) => (
          <polyline key={from} className="run" points={points} />
        ))}
        {picked !== null && at !== undefined && (
          <>
            <line className="cursor" x1={x(picked)} x2={x(picked)} y1={PLOT.top} y2={PLOT.bottom} />
            <circle className="mark" cx={x(picked)} cy={y(at)} r="4" />
          </>
        )}
        <circle className="mark" data-mark="high" cx={x(high.roll)} cy={y(high.chips)} r="4" />
        <text className="name" x={inside(x(high.roll))} y={y(high.chips) - 11}>
          High
        </text>
        <circle className="mark" data-mark="low" cx={x(low.roll)} cy={y(low.chips)} r="4" />
        <text className="name" x={inside(x(low.roll))} y={y(low.chips) + 13}>
          Low
        </text>
        <circle className="mark" data-mark="end" cx={x(end.roll)} cy={y(end.chips)} r="4" />
        <text className="roll first" x={PLOT.left} y={HEIGHT - 8}>
          Roll 0
        </text>
        <text className="roll last" x={PLOT.right} y={HEIGHT - 8}>
          Roll {end.roll}
        </text>
      </svg>
    </figure>
  );
}
