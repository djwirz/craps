import type { Face } from "../view";

const PIPS: Record<Face, [number, number][]> = {
  1: [[20, 20]],
  2: [
    [11, 11],
    [29, 29],
  ],
  3: [
    [11, 11],
    [20, 20],
    [29, 29],
  ],
  4: [
    [11, 11],
    [29, 11],
    [11, 29],
    [29, 29],
  ],
  5: [
    [11, 11],
    [29, 11],
    [20, 20],
    [11, 29],
    [29, 29],
  ],
  6: [
    [11, 10],
    [29, 10],
    [11, 20],
    [29, 20],
    [11, 30],
    [29, 30],
  ],
};

function Die({ face, x }: { face: Face; x: number }) {
  return (
    <g transform={`translate(${x} 0)`} data-face={face}>
      <rect className="die" width={40} height={40} rx={7} />
      {PIPS[face].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} className="pip" cx={cx} cy={cy} r={3.6} />
      ))}
    </g>
  );
}

export function Dice({ faces }: { faces: [Face, Face] }) {
  const [a, b] = faces;
  return (
    <svg className="dice" viewBox="0 0 88 40" role="img" aria-label={`Dice: ${a} and ${b}`}>
      <Die face={a} x={0} />
      <Die face={b} x={48} />
    </svg>
  );
}
