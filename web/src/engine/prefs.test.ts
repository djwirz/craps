import { describe, expect, it } from "vitest";
import type { Box } from "../share/store";
import { DEFAULTS, lineCrossed, readPrefs, savePrefs } from "./prefs";

const holding = (text: string | null): Box => {
  let kept = text;
  const storage = {
    getItem: () => kept,
    setItem: (_: string, value: string) => {
      kept = value;
    },
  } as unknown as Storage;
  return () => storage;
};

describe("saved settings", () => {
  it("come back as saved", () => {
    const box = holding(null);
    const mine = { ...DEFAULTS, speed: "fast", above: 1500, barred: 2 } as const;
    savePrefs(box, mine);
    expect(readPrefs(box)).toEqual(mine);
  });

  it("fall back to the defaults for anything unexpected", () => {
    for (const text of [null, "no", "null", "7", "[]"]) {
      expect(readPrefs(holding(text)), String(text)).toEqual(DEFAULTS);
    }
    const bad = JSON.stringify({ speed: "warp", stopRolls: 3, above: -1, below: 1.5, barred: 7 });
    expect(readPrefs(holding(bad))).toEqual(DEFAULTS);
    expect(
      readPrefs(() => {
        throw new Error("blocked");
      }),
    ).toEqual(DEFAULTS);
  });
});

describe("stop lines", () => {
  const none = { above: null, below: null };
  const chips = [1000, 1050, 1200, 1100, 900, 950, 800];

  it("are crossed by a roll that reaches them", () => {
    expect(lineCrossed(chips, 0, none)).toBeNull();
    expect(lineCrossed(chips, 0, { ...none, above: 1200 })).toEqual({ rule: "above", line: 1200 });
    expect(lineCrossed(chips, 0, { ...none, below: 900 })).toEqual({ rule: "below", line: 900 });
    expect(lineCrossed(chips, 0, { above: 1300, below: 700 })).toBeNull();
  });

  it("stop again only on a new crossing", () => {
    expect(lineCrossed(chips, 4, { ...none, below: 900 })).toEqual({ rule: "below", line: 900 });
    expect(lineCrossed(chips, 6, { ...none, below: 900 })).toBeNull();
    expect(lineCrossed([1000, 800, 700], 1, { ...none, below: 900 })).toBeNull();
  });
});
