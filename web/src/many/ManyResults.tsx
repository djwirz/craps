/**
 * What a batch showed, for one strategy or two side by side. Expected loss (from the house edge)
 * is always set apart from what happened (these dice), and no strategy is called the better one.
 */
import { useState } from "react";
import { chips } from "../results/format";
import type { Strategy } from "../share/run";
import { averages, type BatchResult, type Side } from "./batch";
import { Curves } from "./Curves";

const whole = (amount: number) => chips(Math.round(amount));
/** A change in chips, in words. */
const change = (amount: number) => {
  const n = Math.round(amount);
  return n === 0 ? "level" : `${n < 0 ? "down" : "up"} ${chips(Math.abs(n))}`;
};
const signed = (n: number) => (n > 0 ? `+${chips(n)}` : n < 0 ? `−${chips(-n)}` : "0");
const share = (n: number, runs: number) => `${chips(n)} of ${chips(runs)}`;

type Row = [string, (side: Side) => string];

function Figures({ rows, sides, names }: { rows: Row[]; sides: Side[]; names: string[] }) {
  return (
    <table>
      {sides.length > 1 && (
        <thead>
          <tr>
            <td />
            {names.map((name, i) => (
              <th key={name} scope="col" className={`side-${i}`}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            {sides.map((side, i) => (
              <td key={names[i]}>{value(side)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ManyResults({
  result,
  onOpen,
}: {
  result: BatchResult;
  onOpen: (strategy: Strategy, seed: string) => void;
}) {
  const { request, sides, comparison } = result;
  const names = request.strategies.map((s) => s.name);
  const [a, b] = names;
  const { runs, rolls } = request;
  const [picked, setPicked] = useState(0);
  const any = (count: (side: Side) => number) => sides.some((side) => count(side) > 0);

  const ends: Row[] = [
    ["Middle result (median)", (s) => whole(s.summary.end.median)],
    ["8 in 10 ended from", (s) => `${whole(s.summary.end.p10)} to ${whole(s.summary.end.p90)}`],
    ["Half ended from", (s) => `${whole(s.summary.end.p25)} to ${whole(s.summary.end.p75)}`],
    ["Lowest to highest", (s) => `${whole(s.summary.end.min)} to ${whole(s.summary.end.max)}`],
    ["Ran short", (s) => share(s.summary.short, runs)],
    ...(any((s) => s.summary.stopped)
      ? ([["Stopped by the rules", (s) => share(s.summary.stopped, runs)]] as Row[])
      : []),
    ["Ended above the start", (s) => share(s.summary.ahead, runs)],
    ...(any((s) => s.summary.capped)
      ? ([["Had a bet cut to the table maximum", (s) => share(s.summary.capped, runs)]] as Row[])
      : []),
    ["Money bet, average a run", (s) => whole(averages(s).bet)],
  ];
  const money: Row[] = [
    [
      "Expected, from the house edge",
      (s) => {
        const loss = averages(s).expectedLoss;
        return loss < 0.5 ? "under 1" : `down ${whole(loss)}`;
      },
    ],
    ["What happened in these runs", (s) => change(averages(s).result)],
  ];

  const curves = sides.flatMap((side, i) =>
    side.samples.flatMap((run, n) =>
      // Two strategies are drawn one pair at a time, on the same dice.
      run.curve && (!comparison || n === picked)
        ? [{ key: `${i}-${run.seed}`, points: run.curve, side: i as 0 | 1 }]
        : [],
    ),
  );
  const count = sides[0]?.samples.length ?? 0;

  return (
    <div className="many-results">
      <h3>{comparison ? `${a} and ${b}, on the same dice` : a}</h3>
      <p className="note">
        {chips(runs)} runs of up to {chips(rolls)} rolls, each starting with{" "}
        {chips(sides[0]?.middle.start ?? 0)} chips at a {request.settings.min_bet} to{" "}
        {request.settings.max_bet} table. Figures are chips, counting those on the table.
      </p>

      <section aria-label="How the runs ended">
        <h4>How the runs ended</h4>
        <Figures rows={ends} sides={sides} names={names} />
        <p className="note">
          A run ran short when the bankroll did not cover the strategy's bets. It ends there: a
          batch adds no free chips, so it also bet less.
        </p>
      </section>

      <section aria-label="Expected loss and what happened">
        <h4>Expected loss and what happened, average a run</h4>
        <Figures rows={money} sides={sides} names={names} />
        <p className="note">
          Expected loss is the house edge of each bet times the money bet on it. The gap between it
          and what happened is luck in these dice, not something a strategy does.
        </p>
      </section>

      {comparison && (
        <section aria-label="Run by run">
          <h4>Run by run, the same dice</h4>
          <p>
            {a} ended higher in {chips(comparison.a_ahead)} runs, {b} in {chips(comparison.b_ahead)}
            , level in {chips(comparison.level)}.
          </p>
          <p>
            {a}'s ending chips less {b}'s: middle {signed(comparison.difference.median)}, and in 8
            of 10 from {signed(comparison.difference.p10)} to {signed(comparison.difference.p90)}.
          </p>
          <p className="note">
            They bet differently on the same dice, so they have different amounts at risk. Neither
            changes the house edge of any bet.
          </p>
        </section>
      )}

      <section aria-label="Sample runs">
        <h4>{comparison ? "One run of each, same dice" : `The first ${count} runs`}</h4>
        {comparison && (
          <div className="picks">
            {sides[0]?.samples.map((run, n) => (
              <button
                key={run.seed}
                type="button"
                aria-pressed={n === picked}
                onClick={() => setPicked(n)}
              >
                Run {n + 1}
              </button>
            ))}
          </div>
        )}
        <Curves
          curves={curves}
          rolls={rolls}
          label={`Chips by roll for ${comparison ? `run ${picked + 1} of each strategy` : `the first ${count} runs`}.`}
        />
      </section>

      <section aria-label="Open a run">
        <h4>Open one run</h4>
        {sides.map((side, i) => {
          const strategy = request.strategies[i] as Strategy;
          const shown = comparison ? side.samples.slice(picked, picked + 1) : side.samples;
          return (
            <div key={strategy.id} className="opens">
              {comparison && <p className={`side-${i}`}>{strategy.name}</p>}
              <div className="picks">
                {shown.map((run, n) => (
                  <button key={run.seed} type="button" onClick={() => onOpen(strategy, run.seed)}>
                    Run {(comparison ? picked : n) + 1}: ended {whole(run.end)}
                  </button>
                ))}
                <button type="button" onClick={() => onOpen(strategy, side.middle.seed)}>
                  A middle run: ended {whole(side.middle.end)}
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
