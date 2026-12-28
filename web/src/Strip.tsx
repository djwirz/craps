/**
 * The one line between the felt and the chips that says what the strategy is up to, why the run is
 * paused, or nothing. It keeps its height, so the felt does not jump.
 */
import "@djwirzz/components/sheet";
import { useState } from "react";
import type { Decision } from "./engine/core";
import { bankrollOf } from "./engine/game";
import { betName } from "./engine/names";
import { hasWork, type Play } from "./engine/useGame";

/** The strategy's counts, such as "hits 2", so a strategy that is waiting does not look stuck. */
const counts = (memory: Record<string, number>) =>
  Object.entries(memory)
    .map(([name, value]) => `${name} ${value}`)
    .join(", ");

const bets = (decision: Decision) =>
  decision.actions
    .map(({ action }) =>
      action.amount === 0
        ? `${betName(action.bet)} down`
        : `${betName(action.bet)} ${action.amount}`,
    )
    .join(", ");

function Why({ decision }: { decision: Decision }) {
  return (
    <ul className="why">
      {decision.actions.map(({ action, why, capped }) => (
        <li key={`${action.bet.kind}-${action.bet.number}`}>
          <strong>
            {betName(action.bet)}: {action.amount || "take it down"}
          </strong>
          <span>{why}</span>
          {capped !== null && (
            <span className="cut">
              The strategy asked for {capped}; the table maximum takes {action.amount}.
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Strip({
  play,
  onResults,
  onStrategies,
}: {
  play: Play;
  onResults: () => void;
  onStrategies: () => void;
}) {
  const [why, setWhy] = useState(false);
  const { game, level, decision, placed, fault, throwing, ended, paused } = play;
  const auto = level === "auto_bet" || level === "full_auto";
  const settings = game.state.settings;
  const count = counts(game.memory);

  let text = "";
  let buttons: [string, () => void][] = [];
  let explain: Decision | null = null;

  if (fault) {
    text = "Something went wrong.";
    buttons = [["New run", play.newRun]];
  } else if (ended) {
    text = "Run ended.";
    buttons = [
      ["Results", onResults],
      ["New run", play.newRun],
    ];
  } else if (throwing) {
    text = count;
  } else if (level !== "play" && !decision) {
    text = "No strategy chosen.";
    buttons = [["Choose", onStrategies]];
  } else if (level !== "play" && decision?.short) {
    const { bet, needed, bankroll } = decision.short;
    const covered = settings.starting_bankroll - bankroll >= needed - bankroll;
    const full = bankroll >= settings.starting_bankroll;
    text = `Short: ${betName(bet)} does not fit. It needs ${needed}, you have ${bankroll}.`;
    if (!covered) text += " A refill will not cover it.";
    buttons = [
      ...(full ? [] : [["Add chips", play.refill] as [string, () => void]]),
      ["By hand", () => play.setLevel("play")],
      ["End", play.end],
    ];
  } else if (level !== "play" && decision?.stop) {
    text = `Stopped: ${decision.stop.reason}`;
    buttons = [
      ["By hand", () => play.setLevel("play")],
      ["End", play.end],
    ];
  } else if (level === "coach" && decision) {
    if (hasWork(game, decision) && decision.actions.length > 0) {
      text = `Coach: ${bets(decision)}`;
      explain = decision;
      buttons = [["Bet it", play.bet]];
    } else text = `Coach: nothing to change.`;
    if (count) text += ` (${count})`;
  } else if (auto) {
    if (play.atStop) {
      const { lineStop } = play;
      text = lineStop
        ? `Stopped: your chips ${lineStop.rule === "above" ? "reached" : "fell to"} ${lineStop.line}.`
        : `${game.rolls.length} rolls done.`;
      buttons = [
        ["Results", onResults],
        ["Keep going", play.keepGoing],
      ];
    } else {
      explain = placed?.actions.length ? placed : null;
      text = explain ? `Bet: ${bets(explain)}` : "Nothing to change.";
      if (count) text += ` (${count})`;
    }
    if (level === "full_auto") {
      text = `Roll ${game.rolls.length} of ${Math.max(play.stopAt, game.rolls.length)}. ${text}`;
      if (!play.atStop && paused) text = `Paused. ${text}`;
    }
  } else if (bankrollOf(game) < settings.min_bet && game.state.bets.length === 0) {
    text = "Out of chips.";
    buttons = [
      ["Add chips", play.refill],
      ["End", play.end],
    ];
  }

  return (
    <div className="strip">
      <p>{text}</p>
      {explain && (
        <button type="button" onClick={() => setWhy(true)}>
          Why
        </button>
      )}
      {buttons.map(([label, run]) => (
        <button key={label} type="button" onClick={run}>
          {label}
        </button>
      ))}
      <pb-sheet label="Why" open={why} onpb-close={() => setWhy(false)}>
        {why && explain && <Why decision={explain} />}
      </pb-sheet>
    </div>
  );
}
