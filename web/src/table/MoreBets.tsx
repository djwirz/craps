/**
 * The bets that are not drawn on the felt: buy, lay, the hardways and the one-roll bets (spec §6).
 * Display only, like the felt. It is one component so that a later felt can put it beside the table.
 */

import type { Zone } from "../engine/hand";
import { BETS, type BetId, betText, type TableRules } from "../teach/bets";
import {
  type Bet,
  HARD_NUMBERS,
  ONE_ROLL,
  type OneRoll,
  PLACE_NUMBERS,
  type TableView,
} from "../view";
import { Chip } from "./Chip";
import { betKey } from "./layout";
import { mark, type Roll } from "./roll";
import "./more.css";

const ROLLS: Record<OneRoll, { name: string; text: BetId }> = {
  any_seven: { name: "Any seven", text: "any_seven" },
  any_craps: { name: "Any craps", text: "any_craps" },
  two: { name: "Two", text: "two_twelve" },
  three: { name: "Three", text: "three_eleven" },
  eleven: { name: "Eleven", text: "three_eleven" },
  twelve: { name: "Twelve", text: "two_twelve" },
};

export function MoreBets({
  view,
  roll,
  rules,
  onTap,
}: {
  view: TableView;
  /** The throw that led here, or null while the dice are in the air. */
  roll: Roll | null;
  rules: TableRules;
  onTap: (zone: Zone) => void;
}) {
  const spot = (zone: Zone, name: string, bet: Bet, sub?: string) => {
    const key = betKey(bet);
    const up = view.bets.find((b) => betKey(b) === key);
    const done = roll?.settlements.find((s) => betKey(s.bet) === key);
    const said = done && mark(done);
    const fee = done?.outcome === "win" && done.commission ? ` −${done.commission} fee` : "";
    return (
      <button key={name} type="button" data-more={key} onClick={() => onTap(zone)}>
        <strong>{name}</strong>
        {sub && <span>{sub}</span>}
        <span className="on">
          {up && (
            <>
              <svg viewBox="0 0 28 28" aria-hidden="true">
                <Chip x={14} y={14} amount={up.chips} />
              </svg>
              <span className="hidden">{up.chips} bet</span>
            </>
          )}
          {said && (
            <span className={`said ${said.tone}`}>
              {said.text}
              {fee}
            </span>
          )}
        </span>
      </button>
    );
  };

  const about = (id: BetId) => {
    const { pays, edge, houses } = betText(id, rules);
    return (
      <p>
        Pays {pays}. House edge: {edge}. {houses}
      </p>
    );
  };

  return (
    <div className="more-bets">
      {(["buy", "lay"] as const).map((kind) => (
        <section key={kind}>
          <h3>{kind === "buy" ? "Buy: the number before a 7" : "Lay: a 7 before the number"}</h3>
          <div className="spots six">
            {PLACE_NUMBERS.map((n) =>
              spot({ at: kind, number: n }, `${kind === "buy" ? "Buy" : "Lay"} ${n}`, {
                spot: kind,
                number: n,
                chips: 0,
              }),
            )}
          </div>
          {about(kind)}
        </section>
      ))}

      <section>
        <h3>Hardways: the pair, before a 7 or the number any other way</h3>
        <div className="spots four">
          {HARD_NUMBERS.map((n) =>
            spot(
              { at: "hardway", number: n },
              `Hard ${n}`,
              { spot: "hardway", number: n, chips: 0 },
              BETS[n === 4 || n === 10 ? "hard_4_10" : "hard_6_8"].pays,
            ),
          )}
        </div>
        <p>
          House edge: {BETS.hard_4_10.edge} on 4 and 10, {BETS.hard_6_8.edge} on 6 and 8.{" "}
          {betText("hard_4_10", rules).houses}
        </p>
      </section>

      <section>
        <h3>One roll: decided by the next throw</h3>
        <div className="spots three">
          {ONE_ROLL.map((kind) => {
            const { name, text } = ROLLS[kind];
            const { pays, edge } = BETS[text];
            return spot({ at: kind }, name, { spot: kind, chips: 0 }, `${pays} · ${edge}`);
          })}
        </div>
        <p>The figures are what each pays and its house edge.</p>
      </section>
    </div>
  );
}
