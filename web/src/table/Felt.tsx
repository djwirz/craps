/** The felt, drawn from a TableView. Display only: it decides nothing. */
import { PLACE_NUMBERS, type TableView } from "../view";
import { Chip } from "./Chip";
import {
  AREAS,
  type Area,
  BOX,
  betKey,
  betPosition,
  COLUMN,
  columnLeft,
  HEIGHT,
  WIDTH,
} from "./layout";

function Spot({ area, className = "" }: { area: Area; className?: string }) {
  return (
    <rect
      className={`spot ${className}`}
      x={area.x}
      y={area.y}
      width={area.w}
      height={area.h}
      rx={6}
    />
  );
}

function summary({ point, bets }: TableView) {
  const on = point === null ? "No point" : `Point ${point}`;
  const each = bets.map((b) => `${betKey(b).replaceAll("_", " ").replaceAll("-", " ")} ${b.chips}`);
  return `${on}. Bets: ${each.join(", ") || "none"}.`;
}

export function Felt({ view }: { view: TableView }) {
  const { dont_come, come, field, dont_pass, pass, odds } = AREAS;
  return (
    <svg className="felt" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={summary(view)}>
      {PLACE_NUMBERS.map((n) => {
        const x = columnLeft(n);
        const on = view.point === n;
        return (
          <g key={n} data-number-box={n}>
            <rect className="spot" x={x} y={BOX.top} width={COLUMN} height={BOX.bottom - BOX.top} />
            <rect
              className={on ? "number-band on" : "number-band"}
              x={x}
              y={BOX.number}
              width={COLUMN}
              height={BOX.come - BOX.number}
            />
            <text className={on ? "number on" : "number"} x={x + COLUMN / 2} y={BOX.number + 18}>
              {n}
            </text>
            <line className="rule" x1={x} x2={x + COLUMN} y1={BOX.place} y2={BOX.place} />
            <text className="tiny" x={x + COLUMN / 2} y={BOX.dontCome + 7}>
              DON'T
            </text>
            <text className="tiny" x={x + COLUMN / 2} y={BOX.come + 7}>
              COME
            </text>
            <text className="tiny" x={x + COLUMN / 2} y={BOX.place + 7}>
              PLACE
            </text>
            {on && (
              <g className="puck" transform={`translate(${x + COLUMN - 9} ${BOX.number})`}>
                <circle r={9} />
                <text>ON</text>
              </g>
            )}
          </g>
        );
      })}

      <Spot area={dont_come} className="dark" />
      <text className="label small" x={dont_come.x + dont_come.w / 2} y={dont_come.y + 18}>
        DON'T COME
      </text>
      <Spot area={come} />
      <text className="label big" x={come.x + come.w / 2} y={come.y + 24}>
        COME
      </text>

      <Spot area={field} />
      <text className="label" x={field.x + field.w / 2} y={field.y + 18}>
        FIELD
      </text>
      <text className="label field-numbers" x={field.x + field.w / 2} y={field.y + 46}>
        {view.fieldNumbers.join(" · ")}
      </text>

      <Spot area={dont_pass} className="dark" />
      <text className="label" x={130} y={dont_pass.y + 18}>
        DON'T PASS
      </text>
      <Spot area={pass} />
      <text className="label big" x={130} y={pass.y + 21}>
        PASS LINE
      </text>
      <Spot area={odds} className="dashed" />
      <text className="label small" x={130} y={odds.y + 17}>
        ODDS
      </text>

      {view.bets.map((bet) => (
        <g key={betKey(bet)} data-bet={betKey(bet)}>
          <Chip {...betPosition(bet)} amount={bet.chips} />
        </g>
      ))}
    </svg>
  );
}
