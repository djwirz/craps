/** The felt, drawn from a TableView and the roll that led to it. Display only: it decides nothing. */
import type { CSSProperties } from "react";
import type { Zone } from "../engine/hand";
import { type Bet, PLACE_NUMBERS, type TableView } from "../view";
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
  MORE_CHIP,
  onFelt,
  WIDTH,
} from "./layout";
import { arrivals, leaving, mark, net, type Roll, type Tone } from "./roll";
import "./throw.css";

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

const spoken = (bet: Bet) => betKey(bet).replaceAll("_", " ").replaceAll("-", " ");

function summary({ point, bets }: TableView) {
  const on = point === null ? "No point" : `Point ${point}`;
  const each = bets.map((b) => {
    const cut = b.asked === undefined ? "" : ` at the table maximum, asked ${b.asked}`;
    return `${spoken(b)} ${b.chips}${cut}`;
  });
  return `${on}. Bets: ${each.join(", ") || "none"}.`;
}

/** How far a chip that came from another spot has to slide. */
function slide(from: Bet, to: Bet): CSSProperties {
  const a = betPosition(from);
  const b = betPosition(to);
  return { "--dx": `${a.x - b.x}px`, "--dy": `${a.y - b.y}px` } as CSSProperties;
}

/** The "lowered to the table maximum" mark, just above the chip (spec §4). */
function Lowered({ bet, asked }: { bet: Bet; asked: number }) {
  const { x, y } = betPosition(bet);
  return (
    <g className="table-max" transform={`translate(${x} ${y - 17})`}>
      <rect x={-24} y={-9} width={48} height={18} rx={4} />
      <text y={-4}>TABLE MAX</text>
      <text y={5}>asked {asked}</text>
    </g>
  );
}

/** What a throw did to a spot, written under its chip. */
function Mark({
  x,
  y,
  tone,
  text,
  id,
}: {
  x: number;
  y: number;
  tone: Tone;
  text: string;
  id: string;
}) {
  const width = text.length * 6 + 8;
  return (
    <g className={`mark ${tone}`} data-mark={id} transform={`translate(${x} ${y + 13})`}>
      <rect x={-width / 2} y={-7} width={width} height={14} rx={7} />
      <text>{text}</text>
    </g>
  );
}

/** Where a tap lands, over everything drawn, so that chips never get in the way. */
const ZONES: { zone: Zone; area: Area; name: string }[] = [
  ...PLACE_NUMBERS.flatMap((n) => {
    const box = (top: number, bottom: number) => ({
      x: columnLeft(n),
      y: top,
      w: COLUMN,
      h: bottom - top,
    });
    return [
      {
        zone: { at: "dont_come_number", number: n } as const,
        area: box(BOX.dontCome, BOX.number),
        name: `Lay odds on don't come ${n}`,
      },
      {
        zone: { at: "come_number", number: n } as const,
        area: box(BOX.come, BOX.place),
        name: `Come ${n} odds`,
      },
      {
        zone: { at: "place", number: n } as const,
        area: box(BOX.place, BOX.bottom),
        name: `Place ${n}`,
      },
    ];
  }),
  { zone: { at: "dont_come" }, area: AREAS.dont_come, name: "Don't come" },
  { zone: { at: "come" }, area: AREAS.come, name: "Come" },
  { zone: { at: "field" }, area: AREAS.field, name: "Field" },
  { zone: { at: "dont_pass" }, area: AREAS.dont_pass, name: "Don't pass" },
  { zone: { at: "pass" }, area: AREAS.pass, name: "Pass line" },
  { zone: { at: "odds" }, area: AREAS.odds, name: "Pass odds" },
];

export function Felt({
  view,
  roll = null,
  ghosts = [],
  onTap,
  onMore,
}: {
  view: TableView;
  roll?: Roll | null;
  /** Bets suggested and not yet made. */
  ghosts?: Bet[];
  onTap?: (zone: Zone) => void;
  onMore?: () => void;
}) {
  const table = { view, roll };
  const from = arrivals(table);
  const gone = leaving(table);
  const results = roll?.settlements ?? [];
  const told = results.map((s) => `${spoken(s.bet)} ${mark(s).text}`).join(", ");
  const { dont_come, come, more, field, dont_pass, pass, odds } = AREAS;
  const elsewhere = view.bets.filter((bet) => !onFelt(bet)).reduce((sum, b) => sum + b.chips, 0);
  const settledElsewhere = results.filter((s) => !onFelt(s.bet));
  return (
    // biome-ignore lint/a11y/useSemanticElements: an SVG has no fieldset.
    <svg
      className="felt"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      // A group, so that the spots inside stay reachable.
      role="group"
      aria-label={`${summary(view)}${told ? ` Last roll: ${told}.` : ""}`}
    >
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

      <Spot area={more} className="dashed" />
      <text className="label small" x={more.x + more.w / 2} y={more.y + 13}>
        MORE
      </text>
      <text className="label small" x={more.x + more.w / 2} y={more.y + 26}>
        BETS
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

      {/* Keyed by the roll, so that each throw starts its own movements. */}
      <g key={roll?.number ?? 0}>
        {view.bets.filter(onFelt).map((bet) => {
          const key = betKey(bet);
          const came = from.get(key);
          return (
            <g
              key={key}
              data-bet={key}
              className={came ? "arrive" : undefined}
              style={came ? slide(came, bet) : undefined}
            >
              <Chip {...betPosition(bet)} amount={bet.chips} />
              {bet.asked !== undefined && <Lowered bet={bet} asked={bet.asked} />}
            </g>
          );
        })}
        {elsewhere > 0 && (
          <g data-bet="more">
            <Chip {...MORE_CHIP} amount={elsewhere} />
          </g>
        )}
        {gone.map(({ bet, amount, to }, i) => (
          <g
            // biome-ignore lint/suspicious/noArrayIndexKey: a stake and its winnings share a spot.
            key={`${betKey(bet)}-${i}`}
            className={`leave ${to}`}
            data-leaving={betKey(bet)}
          >
            <Chip {...betPosition(bet)} amount={amount} />
          </g>
        ))}
        {ghosts.map((bet) => (
          <g key={`ghost-${betKey(bet)}`} className="ghost" data-ghost={betKey(bet)}>
            <Chip {...betPosition(bet)} amount={bet.chips} />
          </g>
        ))}
        {results
          .filter((s) => onFelt(s.bet))
          .map((s) => {
            return (
              <Mark key={betKey(s.bet)} {...betPosition(s.bet)} {...mark(s)} id={betKey(s.bet)} />
            );
          })}
        {settledElsewhere.length > 0 && (
          <Mark {...MORE_CHIP} {...net(settledElsewhere)} id="more" />
        )}
      </g>

      {onMore && (
        // biome-ignore lint/a11y/useSemanticElements: an SVG has no button element.
        <rect
          className="tap"
          role="button"
          tabIndex={0}
          aria-label="More bets"
          x={more.x}
          y={more.y}
          width={more.w}
          height={more.h}
          onClick={onMore}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            onMore();
          }}
        />
      )}
      {onTap &&
        ZONES.map(({ zone, area, name }) => (
          // biome-ignore lint/a11y/useSemanticElements: an SVG has no button element.
          <rect
            key={name}
            className="tap"
            role="button"
            tabIndex={0}
            aria-label={name}
            x={area.x}
            y={area.y}
            width={area.w}
            height={area.h}
            onClick={() => onTap(zone)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              onTap(zone);
            }}
          />
        ))}
    </svg>
  );
}
