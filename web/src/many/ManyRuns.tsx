/**
 * The Many runs sheet (spec §6): set up a batch, watch it, cancel it, read it, and open one of its
 * runs. It is opened from the Runs sheet. The batch is played in a worker and goes on if the sheet
 * is closed.
 */
import "@djwirzz/components/sheet";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { randomSeed } from "../engine/game";
import { type Lines, ROLL_COUNTS } from "../engine/prefs";
import { chips } from "../results/format";
import "../results/results.css";
import { STATEMENT } from "../share/picture";
import type { Settings, Strategy } from "../share/run";
import { STRATEGIES } from "../teach/strategies";
import type { BatchRequest } from "./batch";
import { ManyResults } from "./ManyResults";
import { OpenedRun } from "./OpenedRun";
import { useBatch } from "./useBatch";
import "./many.css";

export const RUN_COUNTS = [100, 1_000, 10_000];

const fileOf = (id: string) => STRATEGIES.find((s) => s.id === id)?.file;

export function ManyRuns({
  open,
  onClose,
  chosen,
  settings,
  stops,
}: {
  open: boolean;
  onClose: () => void;
  chosen: string | null;
  settings: Settings;
  /** The stop rules set for Full auto, so a batch starts out matching them. */
  stops: Lines & { stopRolls: number };
}) {
  const { state, start, cancel } = useBatch();
  /** Null until picked here, so the table's strategy is offered first. */
  const [strategy, setStrategy] = useState<string | null>(null);
  const [other, setOther] = useState("");
  const [runs, setRuns] = useState(1_000);
  /** Null until picked here, so the roll stop is offered first. */
  const [picked, setRolls] = useState<number | null>(null);
  const rolls = picked ?? stops.stopRolls;
  const [opened, setOpened] = useState<{ strategy: Strategy; seed: string } | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const first = strategy ?? chosen ?? STRATEGIES[0]?.id ?? "";
  const second = other === first ? "" : other;

  // biome-ignore lint/correctness/useExhaustiveDependencies: a change of view starts at its top.
  useEffect(() => {
    top.current?.scrollIntoView({ block: "nearest" });
  }, [opened]);

  const run = (event: FormEvent) => {
    event.preventDefault();
    const strategies = [first, second].flatMap((id) => fileOf(id) ?? []);
    if (strategies.length === 0) return;
    start({ strategies, settings, runs, rolls, batchSeed: randomSeed() });
  };

  const failed = (reason: string, request: BatchRequest) => (
    <>
      <p className="warn" role="alert">
        The runs stopped on an error: {reason}
      </p>
      <textarea readOnly aria-label="The batch, for a bug report" value={JSON.stringify(request)} />
    </>
  );

  return (
    <pb-sheet label="Many runs" open={open} onpb-close={onClose}>
      <div className="many" ref={top}>
        {opened && state.status === "done" ? (
          <>
            <pb-button variant="secondary" onClick={() => setOpened(null)}>
              Back to the runs
            </pb-button>
            <OpenedRun
              seed={opened.seed}
              strategy={opened.strategy}
              settings={state.result.request.settings}
              rolls={state.result.request.rolls}
            />
          </>
        ) : (
          <>
            <form onSubmit={run}>
              <label>
                Strategy
                <select
                  aria-label="Strategy"
                  value={first}
                  onChange={(e) => setStrategy(e.target.value)}
                >
                  {STRATEGIES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Compare with
                <select
                  aria-label="Compare with"
                  value={second}
                  onChange={(e) => setOther(e.target.value)}
                >
                  <option value="">Nothing</option>
                  {STRATEGIES.filter((s) => s.id !== first).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                How many runs
                <select
                  aria-label="How many runs"
                  value={runs}
                  onChange={(e) => setRuns(Number(e.target.value))}
                >
                  {RUN_COUNTS.map((n) => (
                    <option key={n} value={n}>
                      {chips(n)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Rolls in a run
                <select
                  aria-label="Rolls in a run"
                  value={rolls}
                  onChange={(e) => setRolls(Number(e.target.value))}
                >
                  {ROLL_COUNTS.map((n) => (
                    <option key={n} value={n}>
                      {chips(n)}
                    </option>
                  ))}
                </select>
              </label>
              {state.status !== "running" && (
                <button type="submit" className="go">
                  Run them
                </button>
              )}
            </form>

            {(stops.above !== null || stops.below !== null) && (
              <p className="note">
                Your chip stop lines are not used here: every run plays all its rolls unless it runs
                short.
              </p>
            )}

            {state.status === "running" && (
              <div className="progress">
                <progress aria-label="Runs played" value={state.done} max={state.total} />
                <p role="status">
                  {chips(state.done)} of {chips(state.total)} runs
                </p>
                <pb-button variant="secondary" onClick={cancel}>
                  Cancel
                </pb-button>
              </div>
            )}
            {state.status === "failed" && failed(state.reason, state.request)}
            {state.status === "done" && (
              <ManyResults
                result={state.result}
                onOpen={(strategy, seed) => setOpened({ strategy, seed })}
              />
            )}
          </>
        )}
      </div>
      <p slot="footer" className="many-statement">
        {STATEMENT}
      </p>
    </pb-sheet>
  );
}
