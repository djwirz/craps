/**
 * The `craps-core` package (rules-core, docs/craps-boundary.md), typed. Rules, strategies and dice
 * are all in there (ADR 0004); this only turns its JSON text into values and back.
 */
import init, * as wasm from "craps-core";
import { version } from "craps-core/package.json";
import type { BET_KINDS, Settings, Strategy } from "../share/run";

export type Kind = (typeof BET_KINDS)[number];
export interface BetId {
  kind: Kind;
  number: number | null;
}
export interface State {
  settings: Settings;
  seats: { player: string; bankroll: number }[];
  shooter: string | null;
  point: number | null;
  roll_number: number;
  bets: { seat: string; bet: BetId; amount: number }[];
}
export interface Settlement {
  player: string;
  bet: BetId;
  outcome: "win" | "lose" | "push" | "returned" | "moved";
  amount: number;
  paid: number;
  returned: number;
}
export interface Roll {
  die1: number;
  die2: number;
  total: number;
  /** The point the dice were thrown at. */
  point: number | null;
  seven_out: boolean;
}
export type Action =
  | { type: "join" | "refill"; player: string }
  | { type: "set_bet"; player: string; bet: BetId; amount: number; roll_number: number }
  | { type: "roll"; player: string; die1: number; die2: number; roll_number: number };
export type Memory = Record<string, number>;
export interface Capped {
  bet: BetId;
  asked: number;
  amount: number;
}
export interface Decision {
  actions: { action: Action & { type: "set_bet" }; why: string; capped: number | null }[];
  capped: Capped[];
  short: { bet: BetId; needed: number; bankroll: number } | null;
  stop: { code: string; reason: string; bet: BetId } | null;
}
export interface Options {
  amount: number;
  step: number;
  low: number | null;
  high: number | null;
  removable: boolean;
}

/** The core's refusal; `reason` is a sentence for a person. */
export class Refused extends Error {}

export const CORE_VERSION: string = version;
export const PLAYER = "p";

/** Loads the WebAssembly. Call once, before anything else here. */
export async function loadCore(source?: BufferSource) {
  await init(source && { module_or_path: source });
}

function read<T>(text: string): T {
  const value = JSON.parse(text);
  if (!value.ok) throw new Refused(value.reason);
  return value as T;
}

export const rulesVersion = () => wasm.rules_version();

export const newTable = (settings: Partial<Settings>) =>
  read<{ state: State }>(wasm.new_table_json(JSON.stringify(settings))).state;

export const apply = (state: State, action: Action) =>
  read<{ state: State; settlements: Settlement[]; roll: Roll | null }>(
    wasm.apply_json(JSON.stringify(state), JSON.stringify(action)),
  );

export const spotOptions = (state: State, bet: BetId) =>
  read<{ options: Options }>(
    wasm.spot_options_json(JSON.stringify(state), PLAYER, JSON.stringify(bet)),
  ).options;

export const startMemory = (strategy: Strategy) =>
  read<{ memory: Memory }>(wasm.start_json(JSON.stringify(strategy))).memory;

export const observe = (strategy: Strategy, memory: Memory, roll: Roll) =>
  read<{ memory: Memory }>(
    wasm.observe_json(JSON.stringify(strategy), JSON.stringify(memory), JSON.stringify(roll)),
  ).memory;

export const decide = (strategy: Strategy, state: State, memory: Memory) =>
  read<Decision>(
    wasm.decide_json(
      JSON.stringify(strategy),
      JSON.stringify(state),
      PLAYER,
      JSON.stringify(memory),
    ),
  );

export function throwDice(seed: string, rollNumber: number) {
  return read<{ die1: number; die2: number }>(wasm.throw_json(seed, rollNumber));
}
