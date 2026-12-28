/**
 * The expected loss on a bet, found by throwing all 36 ways through the core until the bet is
 * decided. The page keeps no table of house edges (ADR 0004); edge.test.ts holds these against the
 * ones spec §4 prints.
 */
import type { Settings } from "../share/run";
import { apply, type BetId, type Kind, newTable, PLAYER, type State } from "./core";

/** Enough that every amount below pays in whole chips and is allowed. */
const FLAT = 30;
const ODDS = 60;

const find = (state: State, kind: Kind, number: number | null) =>
  state.bets.find((b) => b.bet.kind === kind && b.bet.number === number);

const set = (state: State, kind: Kind, number: number | null, amount: number) =>
  apply(state, {
    type: "set_bet",
    player: PLAYER,
    bet: { kind, number },
    amount,
    roll_number: state.roll_number,
  }).state;

const throwIt = (state: State, die1: number, die2: number) =>
  apply(state, {
    type: "roll",
    player: PLAYER,
    die1,
    die2,
    roll_number: state.roll_number,
  });

/** Two faces for each point number, to set up a table. */
const FACES: Record<number, [number, number]> = {
  4: [2, 2],
  5: [2, 3],
  6: [3, 3],
  8: [4, 4],
  9: [4, 5],
  10: [5, 5],
};

/** A fresh table with the bet just made. */
function placed(settings: Partial<Settings>, { kind, number }: BetId): State {
  let state = apply(newTable(settings), { type: "join", player: PLAYER }).state;
  const pointOn = (n: number) => {
    const [a, b] = FACES[n] as [number, number];
    state = throwIt(state, a, b).state;
  };
  if (kind === "pass" || kind === "dont_pass" || kind === "field") {
    return set(state, kind, null, FLAT);
  }
  if (kind === "pass_odds" || kind === "dont_pass_odds") {
    state = set(state, kind === "pass_odds" ? "pass" : "dont_pass", null, FLAT);
    pointOn(number ?? 6);
    return set(state, kind, null, ODDS);
  }
  // The rest are made with a point on; any will do.
  pointOn(4);
  if (kind === "place") return set(state, kind, number, ODDS);
  if (kind === "come" || kind === "dont_come") return set(state, kind, null, FLAT);
  const flat = kind === "come_odds" ? "come" : "dont_come";
  state = set(state, flat, null, FLAT);
  pointOn(number as number);
  return set(state, kind, number, ODDS);
}

/** The bet's average result per chip, once decided. A push leaves it up, so it is not counted. */
function value(settings: Partial<Settings>, bet: BetId): number {
  const nodes = new Map<string, { sum: number; next: string[] }>();
  const visit = (state: State, at: BetId): string => {
    const key = `${state.point}|${at.kind}|${at.number}`;
    if (nodes.has(key)) return key;
    const node = { sum: 0, next: [] as string[] };
    nodes.set(key, node);
    for (let die1 = 1; die1 <= 6; die1++) {
      for (let die2 = 1; die2 <= 6; die2++) {
        const result = throwIt(state, die1, die2);
        const s = result.settlements.find(
          (x) => x.bet.kind === at.kind && x.bet.number === at.number,
        );
        if (s?.outcome === "win") node.sum += s.paid / s.amount / 36;
        else if (s?.outcome === "lose") node.sum -= 1 / 36;
        else if (s?.outcome !== "returned") {
          const to = s?.outcome === "moved" ? { kind: at.kind, number: die1 + die2 } : at;
          if (find(result.state, to.kind, to.number)) node.next.push(visit(result.state, to));
        }
      }
    }
    return key;
  };
  const start = visit(placed(settings, bet), {
    kind: bet.kind,
    // A line bet's odds carry no number; the point is the table's.
    number: bet.kind === "pass_odds" || bet.kind === "dont_pass_odds" ? null : bet.number,
  });

  const values = new Map([...nodes.keys()].map((key) => [key, 0]));
  for (let pass = 0; pass < 200; pass++) {
    for (const [key, { sum, next }] of nodes) {
      values.set(
        key,
        next.reduce((total, to) => total + (values.get(to) ?? 0) / 36, sum),
      );
    }
  }
  return values.get(start) ?? 0;
}

/** Only the settings that change what a bet is worth; table limits stay at their defaults. */
const relevant = (s: Settings): Partial<Settings> => ({
  field_pays: s.field_pays,
  barred: s.barred,
  place_on_come_out: s.place_on_come_out,
  come_odds_on_come_out: s.come_odds_on_come_out,
  dont_come_odds_on_come_out: s.dont_come_odds_on_come_out,
});

const known = new Map<string, number>();

export function houseEdge(settings: Settings, { kind, number }: BetId): number {
  const table = relevant(settings);
  // A Come bet is one bet however it is decided, so its number does not change its edge.
  const travels = kind === "come" || kind === "dont_come";
  const bet = { kind, number: travels ? null : number };
  const key = `${JSON.stringify(table)}|${bet.kind}|${bet.number}`;
  let edge = known.get(key);
  if (edge === undefined) {
    edge = -value(table, bet);
    known.set(key, edge);
  }
  return edge;
}

export const expectedLoss = (settings: Settings, bet: BetId, amount: number) =>
  amount * houseEdge(settings, bet);
