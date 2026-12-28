/** A chip at a point of the surrounding SVG, showing how much it stands for. */
export function Chip({
  x,
  y,
  amount,
  r = 12,
}: {
  x: number;
  y: number;
  amount: number;
  r?: number;
}) {
  const colour = amount >= 100 ? "c100" : amount >= 25 ? "c25" : amount >= 5 ? "c5" : "c1";
  return (
    <g className={`chip ${colour}`} transform={`translate(${x} ${y})`}>
      <circle className="disc" r={r} />
      <circle className="ring" r={r - 2.5} />
      <text className="value">{amount}</text>
    </g>
  );
}
