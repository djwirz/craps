/** One portrait screen: the level switch, the felt, the chips, the dice and Roll. */
import { useCallback, useMemo, useState } from "react";
import { chipsHeld, results, strategyHasBet, toRun } from "./engine/game";
import { type Level, useGame } from "./engine/useGame";
import { CHIP_VALUES, toBet } from "./engine/view";
import { LevelSwitch } from "./LevelSwitch";
import { ResultsSheet } from "./results/ResultsSheet";
import { Strip } from "./Strip";
import { Runs } from "./share/Runs";
import { ChipRail, type Picked } from "./table/ChipRail";
import { Felt } from "./table/Felt";
import { MoreBets } from "./table/MoreBets";
import { news } from "./table/roll";
import { ThrowDice } from "./table/ThrowDice";
import { Settings } from "./teach/Settings";
import { STRATEGIES } from "./teach/strategies";
import { Teach, type TeachSheet } from "./teach/Teach";

export function App() {
  const play = useGame();
  const { game, shown, throwing, level, decision, setLevel } = play;
  const { view, roll } = shown;
  const [picked, setPicked] = useState<Picked>(5);
  const [sheet, setSheet] = useState<TeachSheet>(null);
  const [resultsOpen, setResultsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  /** The level asked for before there was a strategy to run it. */
  const [wanted, setWanted] = useState<Level | null>(null);

  const chooseLevel = useCallback(
    (next: Level) => {
      if (next !== "play" && !game.strategy) {
        setWanted(next);
        setSheet("strategy");
      } else setLevel(next);
    },
    [game.strategy, setLevel],
  );

  const ghosts = useMemo(
    () =>
      level === "coach" && !throwing && decision
        ? decision.actions
            .filter(({ action }) => action.amount > 0)
            .map(({ action }) => toBet(action.bet, action.amount))
        : [],
    [level, throwing, decision],
  );

  const autoRolling = level === "full_auto" && !play.ended;
  /** An auto run that cannot go on: the strip says why and what can be done. */
  const stuck = level !== "play" && level !== "coach" && !!(decision?.short || decision?.stop);
  const primary = play.ended
    ? { label: "New run", act: play.newRun }
    : autoRolling && !play.atStop && !stuck
      ? { label: play.paused ? "Resume" : "Pause", act: play.pause }
      : { label: "Roll", act: play.toss };

  // A fault, or a strategy asking for a bet the rules refuse, comes with the run (spec §7).
  const report =
    play.fault?.run ?? (stuck && decision?.stop ? JSON.stringify(toRun(game)) : undefined);

  const said = play.fault
    ? `Error: ${play.fault.reason}`
    : (play.refused ?? (throwing ? "The dice are in the air." : news(shown)));

  return (
    <main>
      <h1 className="hidden">Craps</h1>
      <Teach
        open={sheet}
        onOpen={(next) => {
          setSheet(next);
          if (next === null) setWanted(null);
        }}
        chosen={game.strategy?.id ?? null}
        restarts={strategyHasBet(game)}
        rules={game.state.settings}
        onChoose={(id) => {
          const strategy = STRATEGIES.find((s) => s.id === id)?.file;
          if (strategy) play.choose(strategy);
          if (wanted) setLevel(wanted);
          setWanted(null);
          setSheet(null);
        }}
      >
        <Runs game={game} onNewRun={play.newRun} prefs={play.prefs} />
        <Settings
          prefs={play.prefs}
          onPrefs={play.setPrefs}
          held={chipsHeld(game.state)}
          table={game.state.settings}
          onNewRun={play.newRun}
        />
      </Teach>
      <LevelSwitch level={level} onLevel={chooseLevel} />
      <Felt
        view={view}
        roll={throwing ? null : roll}
        ghosts={ghosts}
        onTap={(zone) => play.tap(zone, picked)}
        onMore={() => setMoreOpen(true)}
      />
      <p className="news" aria-live="polite">
        {said}
      </p>
      {report && (
        <textarea
          className="fault"
          readOnly
          aria-label="The run, for a bug report"
          value={report}
        />
      )}
      <Strip
        play={play}
        onResults={() => setResultsOpen(true)}
        onStrategies={() => setSheet("strategy")}
      />
      <ChipRail values={CHIP_VALUES} picked={picked} onPick={setPicked} bankroll={view.bankroll} />
      <div className="throw">
        <ThrowDice faces={view.dice} throwing={throwing} onThrow={play.toss} />
        <ResultsSheet open={resultsOpen} onOpen={setResultsOpen} run={results(game)} />
        <pb-button
          variant="primary"
          disabled={stuck && !play.ended ? true : undefined}
          onClick={primary.act}
        >
          {primary.label}
        </pb-button>
      </div>
      <pb-sheet label="More bets" open={moreOpen} onpb-close={() => setMoreOpen(false)}>
        {moreOpen && (
          <>
            <MoreBets
              view={view}
              roll={throwing ? null : roll}
              rules={game.state.settings}
              onTap={(zone) => play.tap(zone, picked)}
            />
            <div slot="footer">
              <p className="more-said" aria-live="polite">
                {said}
              </p>
              <ChipRail
                values={CHIP_VALUES}
                picked={picked}
                onPick={setPicked}
                bankroll={view.bankroll}
              />
            </div>
          </>
        )}
      </pb-sheet>
      <p className="statement">
        Play money. No strategy changes the house edge of any bet. One run is mostly luck.
      </p>
    </main>
  );
}
