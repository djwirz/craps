/** The run on screen, and who is betting and throwing (spec §6). */
import { useEffect, useMemo, useState } from "react";
import type { HandAction, Strategy } from "../share/run";
import { useThrow } from "../table/useThrow";
import { type Decision, Refused } from "./core";
import { act, choose, type Game, newGame, nextRoll, suggestion, throwRoll, toRun } from "./game";
import { addChip, takeDown, type Zone } from "./hand";
import { tableOf } from "./view";

export type Level = "play" | "coach" | "auto_bet" | "full_auto";

/** A full-auto run stops itself after this many rolls, and can be told to go on. */
export const RUN_LENGTH = 200;
/** How long the table is left to be read before the strategy changes it, and before the next throw. */
const SETTLE_MS = 600;
const PACE_MS = 500;

const isAuto = (level: Level) => level === "auto_bet" || level === "full_auto";

/** Does `step` after a wait, and not while a sheet is open over the table to be read. */
function later(step: () => void, ms: number) {
  const timer = setInterval(() => {
    if (document.querySelector("pb-sheet[open]")) return;
    clearInterval(timer);
    step();
  }, ms);
  return () => clearInterval(timer);
}

/** Whether applying the strategy would change the table or its record. */
export function hasWork(game: Game, decision: Decision) {
  if (decision.short || decision.stop) return false;
  if (decision.actions.length > 0) return true;
  const roll = nextRoll(game);
  return decision.capped.some(
    (c) => !game.lowered.some((l) => l.roll === roll && l.asked === c.asked),
  );
}

export function useGame() {
  const [game, setGame] = useState(() => newGame());
  const [level, setLevel] = useState<Level>("play");
  const [paused, setPaused] = useState(false);
  const [ended, setEnded] = useState(false);
  const [stopAt, setStopAt] = useState(RUN_LENGTH);
  /** Why the last tap did nothing. */
  const [refused, setRefused] = useState<string | null>(null);
  /** A fault, not a refusal: shown with the run so it can be replayed (spec §7). */
  const [fault, setFault] = useState<{ reason: string; run: string } | null>(null);
  /** What the strategy last put up, so auto play can say why. */
  const [placed, setPlaced] = useState<Decision | null>(null);

  const table = useMemo(() => tableOf(game), [game]);
  const { shown, throwing } = useThrow(table);
  const decision = useMemo(() => (fault ? null : suggestion(game)), [game, fault]);
  const busy = throwing || ended || fault !== null;

  /** Runs a step on the game, keeping it only if all of it worked. */
  const step = (change: (from: Game) => Game) => {
    try {
      setGame(change(game));
      setRefused(null);
    } catch (error) {
      if (error instanceof Refused) setRefused(error.message);
      else {
        setFault({
          reason: `${error instanceof Error ? error.message : error} (roll ${nextRoll(game)})`,
          run: JSON.stringify(toRun(game)),
        });
      }
    }
  };

  const bet = () => {
    if (busy || !decision) return;
    step((from) => act(from, { action: "strategy" }));
    setPlaced(decision);
  };

  const toss = () => {
    if (busy) return;
    if (isAuto(level) && decision && (decision.short || decision.stop)) return;
    step((from) => {
      const ready =
        isAuto(level) && decision && hasWork(from, decision)
          ? act(from, { action: "strategy" })
          : from;
      return throwRoll(ready);
    });
    if (isAuto(level) && decision && hasWork(game, decision)) setPlaced(decision);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: bet and toss are remade from these.
  useEffect(() => {
    if (busy || !isAuto(level) || !decision) return;
    if (hasWork(game, decision)) return later(bet, SETTLE_MS);
    const stuck = decision.short || decision.stop;
    if (level === "full_auto" && !paused && !stuck && game.rolls.length < stopAt) {
      return later(toss, PACE_MS);
    }
  }, [game, level, paused, busy, decision, stopAt]);

  const hand = (action: HandAction) => step((from) => act(from, action));

  /** A chip on a spot, or taking a bet down. A hand bet takes control back from the strategy. */
  const tap = (zone: Zone, chip: number | "down") => {
    if (busy) return;
    if (isAuto(level)) setLevel("play");
    if (chip === "down") {
      const action = takeDown(game.state, zone);
      if (action) hand(action);
      else setRefused("There is nothing there to take down.");
      return;
    }
    const action = addChip(game.state, zone, chip);
    if ("full" in action) setRefused("That is the most this spot takes.");
    else hand(action);
  };

  const fresh = (next: Game) => {
    setGame(next);
    setEnded(false);
    setPaused(false);
    setStopAt(RUN_LENGTH);
    setRefused(null);
    setFault(null);
    setPlaced(null);
  };

  return {
    game,
    shown,
    throwing,
    decision,
    level,
    paused,
    ended,
    fault,
    refused,
    placed,
    atStop: level === "full_auto" && game.rolls.length >= stopAt,
    setLevel: (next: Level) => {
      setLevel(next);
      setPaused(false);
      setRefused(null);
      // Picking full auto again after its stop means carry on.
      if (next === "full_auto" && game.rolls.length >= stopAt) {
        setStopAt(game.rolls.length + RUN_LENGTH);
      }
    },
    bet,
    toss,
    tap,
    refill: () => !busy && hand({ action: "refill" }),
    pause: () => setPaused((p) => !p),
    keepGoing: () => setStopAt(game.rolls.length + RUN_LENGTH),
    end: () => {
      setEnded(true);
      setLevel("play");
    },
    newRun: () => fresh(newGame({ strategy: game.strategy })),
    choose: (strategy: Strategy) => {
      const next = choose(game, strategy);
      if (next.rolls.length === 0 && game.rolls.length > 0) fresh(next);
      else {
        setGame(next);
        setPlaced(null);
      }
    },
  };
}

export type Play = ReturnType<typeof useGame>;
