/** One run's results (spec §6). */
import { BankrollChart } from "./BankrollChart";
import { chips } from "./format";
import { groupLowered, outcome, summarize } from "./summary";
import type { RunResults } from "./types";

export function ResultsBody({ run }: { run: RunResults }) {
  const { start, high, low, end } = summarize(run.bankroll);
  const loss = Math.round(run.expectedLoss);
  const { added, net } = outcome(run.bankroll, run.refills);
  const lowered = groupLowered(run.lowered);

  return (
    <div className="results">
      <BankrollChart bankroll={run.bankroll} refills={run.refills} />
      <dl className="points">
        {(
          [
            ["Start", start],
            ["High", high],
            ["Low", low],
            ["End", end],
          ] as const
        ).map(([name, point]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{chips(point.chips)}</dd>
          </div>
        ))}
      </dl>
      <dl className="money">
        {added > 0 && (
          <>
            <div>
              <dt>Chips added (dashed upright line)</dt>
              <dd>{chips(added)} chips</dd>
            </div>
            <div>
              <dt>Result, not counting added chips</dt>
              <dd>
                {net < 0 ? "down" : "up"} {chips(Math.abs(net))} chips
              </dd>
            </div>
          </>
        )}
        <div>
          <dt>Total money bet</dt>
          <dd>{chips(run.totalBet)} chips</dd>
        </div>
        {run.commission > 0 && (
          <div>
            <dt>Commission paid on buy and lay</dt>
            <dd>{chips(run.commission)} chips</dd>
          </div>
        )}
        <div>
          <dt>Expected loss on that money</dt>
          <dd>{loss < 1 ? "under 1 chip" : `about ${chips(loss)} chips`}</dd>
        </div>
      </dl>
      {lowered.length > 0 && (
        <section className="lowered">
          <h3>Lowered to the table maximum</h3>
          <ul>
            {lowered.map((l) => (
              <li key={`${l.bet}|${l.asked}|${l.placed}`}>
                {l.bet}: the strategy asked for {chips(l.asked)}, {chips(l.placed)} was bet (
                {l.times === 1 ? `roll ${l.roll}` : `${l.times} times, first on roll ${l.roll}`}).
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="note">
        Bankroll includes the chips on the table. Total money bet counts a bet each time it wins or
        loses.
        {run.commission > 0 &&
          " Expected loss includes the commission on bets that were decided, not on ones taken down first."}
      </p>
    </div>
  );
}
