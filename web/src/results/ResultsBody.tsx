/** One run's results (spec §6). `madeUp` says so on screen while there is no real run to show. */
import { BankrollChart } from "./BankrollChart";
import { chips } from "./format";
import { summarize } from "./summary";
import type { RunResults } from "./types";

export function ResultsBody({ run, madeUp }: { run: RunResults; madeUp?: boolean }) {
  const { start, high, low, end } = summarize(run.bankroll);
  const loss = Math.round(run.expectedLoss);

  return (
    <div className="results">
      {madeUp && <p className="made-up">Made-up numbers, not a real run.</p>}
      <BankrollChart bankroll={run.bankroll} />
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
        <div>
          <dt>Total money bet</dt>
          <dd>{chips(run.totalBet)} chips</dd>
        </div>
        <div>
          <dt>Expected loss on that money</dt>
          <dd>{loss < 1 ? "under 1 chip" : `about ${chips(loss)} chips`}</dd>
        </div>
      </dl>
      <p className="note">Bankroll includes the chips on the table.</p>
    </div>
  );
}
