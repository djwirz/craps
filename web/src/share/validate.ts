/**
 * A strict check of anything that claims to be a run: every key known, every value in range,
 * everything bounded. It gives back the whole run or one reason, never part of one. It checks
 * shape only; whether the bets are allowed is the core's business.
 */
import { BET_KINDS, type Run } from "./run";

export const MAX_ROLLS = 10_000;

class Bad extends Error {}

type Check = (value: unknown, at: string) => void;

const fail = (at: string, what: string): never => {
  throw new Bad(`${at} ${what}.`);
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Exactly these keys; those ending in "?" may be left out. */
const object =
  (shape: Record<string, Check>): Check =>
  (value, at) => {
    if (!isObject(value)) return fail(at, "is not an object");
    const known = new Map(
      Object.entries(shape).map(([key, check]) => [
        key.replace("?", ""),
        { check, optional: key.endsWith("?") },
      ]),
    );
    for (const key of Object.keys(value)) {
      if (!known.has(key)) fail(at, "has a field this version does not know");
    }
    for (const [key, { check, optional }] of known) {
      if (Object.hasOwn(value, key)) check(value[key], `${at}.${key}`);
      else if (!optional) fail(`${at}.${key}`, "is missing");
    }
  };

/** Any names, such as a strategy's counters. */
const record =
  (check: Check, max: number): Check =>
  (value, at) => {
    if (!isObject(value)) return fail(at, "is not an object");
    const entries = Object.entries(value);
    if (entries.length > max) fail(at, "has too many entries");
    for (const [key, entry] of entries) {
      if (!/^[a-z][a-z0-9_]{0,29}$/.test(key)) fail(at, "has a name that is not allowed");
      check(entry, `${at}.${key}`);
    }
  };

const list =
  (check: Check, max: number): Check =>
  (value, at) => {
    if (!Array.isArray(value)) return fail(at, "is not a list");
    if (value.length > max) fail(at, "is too long");
    value.forEach((entry, i) => {
      check(entry, `${at}[${i}]`);
    });
  };

const int =
  (min: number, max: number): Check =>
  (value, at) => {
    if (!Number.isInteger(value) || (value as number) < min || (value as number) > max) {
      fail(at, `is not a whole number from ${min} to ${max}`);
    }
  };

/** Text that may be shown: no control, direction-changing or unassigned characters. */
const text =
  (max: number, pattern?: RegExp): Check =>
  (value, at) => {
    if (typeof value !== "string") return fail(at, "is not text");
    if (value.length > max) fail(at, "is too long");
    if (/[\p{Cc}\p{Cf}\p{Cs}\p{Cn}]/u.test(value)) fail(at, "has hidden characters");
    if (pattern && !pattern.test(value)) fail(at, "is not written as expected");
  };

const oneOf =
  (...allowed: unknown[]): Check =>
  (value, at) => {
    if (!allowed.includes(value)) fail(at, "is not one of the values this version knows");
  };

const bool = oneOf(true, false);
const nullOr =
  (check: Check): Check =>
  (value, at) => {
    if (value !== null) check(value, at);
  };

const CHIPS = 1_000_000_000;
const chips = int(0, CHIPS);
const multiple = int(0, 100);
const number = oneOf(4, 5, 6, 8, 9, 10);
const point = oneOf("on", "off");

const test = object({ "is?": chips, "at_least?": chips, "at_most?": chips });

const strategy = object({
  format: oneOf(1),
  id: text(40, /^[a-z0-9-]+$/),
  version: int(1, 1_000_000),
  name: text(60),
  sources: list(object({ name: text(120), url: text(300) }), 10),
  choices: list(text(500), 30),
  "base_minimum?": int(1, CHIPS),
  counters: record(chips, 20),
  observe: list(
    object({
      on: object({
        "total?": list(int(2, 12), 11),
        "point?": point,
        "seven_out?": bool,
        "counter?": record(test, 20),
      }),
      set: record(object({ "to?": chips, "add?": int(-CHIPS, CHIPS) }), 20),
    }),
    40,
  ),
  rules: list(
    object({
      when: object({
        "point?": point,
        "covered?": test,
        "dont_come?": oneOf("none", "waiting", "numbered"),
        "counter?": record(test, 20),
      }),
      want: list(
        object({
          spot: oneOf("pass", "dont_pass", "come", "dont_come", "odds", "place", "field"),
          "number?": number,
          "on?": oneOf("pass", "dont_pass", "come", "dont_come", "each"),
          amount: (value, at) => {
            if (value !== "full") object({ "units?": chips, "chips?": chips })(value, at);
          },
        }),
        40,
      ),
      why: text(500),
    }),
    100,
  ),
});

/** The bets a format 2 run could hold: those before buy, lay and the middle of the table. */
const FORMAT_2_KINDS = BET_KINDS.slice(0, BET_KINDS.indexOf("buy"));

const handAction =
  (kinds: readonly string[]): Check =>
  (value, at) => {
    if (isObject(value) && (value.action === "refill" || value.action === "strategy")) {
      object({ action: oneOf("refill", "strategy") })(value, at);
    } else {
      object({
        action: oneOf("set_bet"),
        bet: oneOf(...kinds),
        number: nullOr(number),
        amount: chips,
      })(value, at);
    }
  };

const SETTINGS = {
  min_bet: int(1, CHIPS),
  max_bet: int(1, CHIPS),
  starting_bankroll: int(1, CHIPS),
  odds: object({ four_ten: multiple, five_nine: multiple, six_eight: multiple }),
  lay_multiple: multiple,
  field_pays: oneOf("las_vegas", "pennsylvania"),
  barred: oneOf(2, 12),
  place_on_come_out: bool,
  come_odds_on_come_out: bool,
  dont_come_odds_on_come_out: bool,
};

const runOf = (format: 2 | 3) =>
  object({
    format: oneOf(format),
    rules_version: int(1, 1_000_000),
    core: text(20, /^\d{1,4}\.\d{1,4}\.\d{1,4}$/),
    settings: object(
      format === 2
        ? SETTINGS
        : { ...SETTINGS, commission: oneOf("on_bet", "on_win"), hardways_on_come_out: bool },
    ),
    strategy: nullOr(strategy),
    seed: text(64, /^[A-Za-z0-9_-]*$/),
    dice: text(MAX_ROLLS * 2, /^(?:[1-6][1-6])*$/),
    overrides: list(
      object({
        roll: int(1, MAX_ROLLS + 1),
        actions: list(handAction(format === 2 ? FORMAT_2_KINDS : BET_KINDS), 200),
      }),
      MAX_ROLLS + 1,
    ),
  });

type Format2 = Omit<Run, "format" | "settings"> & {
  format: 2;
  settings: Omit<Run["settings"], "commission" | "hardways_on_come_out">;
};

/**
 * A run from before buy, lay and the middle bets (ADR 0012). It can hold none of them, so the two
 * settings it is given here change nothing that happens in it.
 */
const fromFormat2 = (run: Format2): Run => ({
  ...run,
  format: 3,
  settings: { ...run.settings, commission: "on_bet", hardways_on_come_out: true },
});

export type Checked = { ok: true; run: Run } | { ok: false; reason: string };

export function checkRun(value: unknown): Checked {
  try {
    if (isObject(value) && Number.isInteger(value.format) && (value.format as number) > 3) {
      return { ok: false, reason: "This run was made by a newer version of the page." };
    }
    if (isObject(value) && value.format === 1) {
      return {
        ok: false,
        reason: "This run was made by the preview page, before the game could play.",
      };
    }
    const old = isObject(value) && value.format === 2;
    runOf(old ? 2 : 3)(value, "run");
    const checked = old ? fromFormat2(value as Format2) : (value as Run);
    const bets = checked.overrides.some((o) => o.actions.some((a) => a.action === "strategy"));
    if (bets && checked.strategy === null) {
      return { ok: false, reason: "The run has strategy bets and no strategy." };
    }
    let last = 0;
    for (const { roll } of checked.overrides) {
      if (roll <= last || roll > checked.dice.length / 2 + 1) {
        return { ok: false, reason: "The hand actions do not match the dice." };
      }
      last = roll;
    }
    return { ok: true, run: checked };
  } catch (error) {
    if (error instanceof Bad) return { ok: false, reason: `Not a valid run: ${error.message}` };
    throw error;
  }
}
