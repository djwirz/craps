/**
 * A person's own settings: how fast Full auto goes, when it stops, and the table rules where houses
 * differ (spec §4, §6; ADR 0011). None of it is part of a strategy. They are kept on the device and
 * read as untrusted text: anything unexpected falls back to the default.
 */
import type { Settings } from "../share/run";
import type { Box } from "../share/store";

export const SPEEDS = ["slow", "normal", "fast"] as const;
export type Speed = (typeof SPEEDS)[number];

/** The waits of Full auto, in ms: before the strategy changes the table, and before a throw. */
export const PACE: Record<Speed, { settle: number; throwAfter: number }> = {
  slow: { settle: 1500, throwAfter: 1500 },
  normal: { settle: 600, throwAfter: 500 },
  fast: { settle: 150, throwAfter: 150 },
};

/** The same lengths Many runs offers, so one run and a batch can be set alike. */
export const ROLL_COUNTS = [50, 200, 1_000];

export interface Lines {
  /** Stop when chips rise to this, or null. */
  above: number | null;
  /** Stop when chips fall to this, or null. */
  below: number | null;
}

export interface Prefs extends Lines {
  speed: Speed;
  stopRolls: number;
  field_pays: Settings["field_pays"];
  barred: Settings["barred"];
  commission: Settings["commission"];
  hardways_on_come_out: boolean;
}

export const DEFAULTS: Prefs = {
  speed: "normal",
  stopRolls: 200,
  above: null,
  below: null,
  field_pays: "las_vegas",
  barred: 12,
  commission: "on_bet",
  hardways_on_come_out: true,
};

export const tableSettings = ({ field_pays, barred, commission, hardways_on_come_out }: Prefs) => ({
  field_pays,
  barred,
  commission,
  hardways_on_come_out,
});

type TableSettings = ReturnType<typeof tableSettings>;

/** Whether two tables differ in any rule a person can change. */
export const rulesDiffer = (a: TableSettings, b: TableSettings) =>
  a.field_pays !== b.field_pays ||
  a.barred !== b.barred ||
  a.commission !== b.commission ||
  a.hardways_on_come_out !== b.hardways_on_come_out;

export const MAX_LINE = 1_000_000_000;
export const asLine = (value: unknown) =>
  Number.isInteger(value) && (value as number) > 0 && (value as number) <= MAX_LINE
    ? (value as number)
    : null;

const KEY = "craps.settings";

export function readPrefs(box: Box): Prefs {
  let saved: Record<string, unknown> = {};
  try {
    const value: unknown = JSON.parse(box().getItem(KEY) ?? "{}");
    if (typeof value === "object" && value !== null) saved = value as Record<string, unknown>;
  } catch {
    // No storage, or text that is not ours: the defaults.
  }
  const pick = <T>(value: unknown, allowed: readonly T[], otherwise: T) =>
    allowed.includes(value as T) ? (value as T) : otherwise;
  return {
    speed: pick(saved.speed, SPEEDS, DEFAULTS.speed),
    stopRolls: pick(saved.stopRolls, ROLL_COUNTS, DEFAULTS.stopRolls),
    above: asLine(saved.above),
    below: asLine(saved.below),
    field_pays: pick(saved.field_pays, ["las_vegas", "pennsylvania"], DEFAULTS.field_pays),
    barred: pick(saved.barred, [2, 12], DEFAULTS.barred),
    commission: pick(saved.commission, ["on_bet", "on_win"], DEFAULTS.commission),
    hardways_on_come_out: pick(
      saved.hardways_on_come_out,
      [true, false],
      DEFAULTS.hardways_on_come_out,
    ),
  };
}

export function savePrefs(box: Box, prefs: Prefs) {
  try {
    box().setItem(KEY, JSON.stringify(prefs));
  } catch {
    // Storage full or blocked: the settings last as long as the page.
  }
}

export interface LineStop {
  rule: "above" | "below";
  line: number;
}

/**
 * The first line crossed by a roll after roll `since`. `chips` holds the start, then the bankroll and
 * table together after each roll, as the chart and the core's batches count them. A line counts on
 * the roll that crosses it, so a run that carries on stops again only on a new crossing.
 */
export function lineCrossed(
  chips: readonly number[],
  since: number,
  { above, below }: Lines,
): LineStop | null {
  for (let n = since + 1; n < chips.length; n++) {
    const before = chips[n - 1] as number;
    const after = chips[n] as number;
    if (above !== null && before < above && after >= above) return { rule: "above", line: above };
    if (below !== null && before > below && after <= below) return { rule: "below", line: below };
  }
  return null;
}
