/** One run of a batch, played again by the page from its seed, as the table would play it. */
import { useEffect, useMemo, useState } from "react";
import { playOut, results, toRun } from "../engine/game";
import { ResultsBody } from "../results/ResultsBody";
import { encodeRun } from "../share/codec";
import { RunCard } from "../share/RunCard";
import type { Settings, Strategy } from "../share/run";

export function OpenedRun({
  seed,
  strategy,
  settings,
  rolls,
}: {
  seed: string;
  strategy: Strategy;
  settings: Settings;
  rolls: number;
}) {
  const game = useMemo(
    () => playOut({ seed, strategy, settings, rolls }),
    [seed, strategy, settings, rolls],
  );
  const run = useMemo(() => toRun(game), [game]);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    let stale = false;
    encodeRun(run).then(
      (next) => {
        if (!stale) setToken(next);
      },
      () => {},
    );
    return () => {
      stale = true;
    };
  }, [run]);

  return (
    <div className="opened-run">
      {token && <RunCard run={run} token={token} game={game} onSaved={() => {}} />}
      {game.rolls.length < rolls && (
        <p className="note">
          It ended early, after {game.rolls.length} rolls, as it did in the batch.
        </p>
      )}
      <ResultsBody run={results(game)} />
    </div>
  );
}
