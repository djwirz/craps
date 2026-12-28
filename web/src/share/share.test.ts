import { describe, expect, test } from "vitest";
import { fakeRun } from "../results/fixtures";
import { decodeRun, encodeRun, linkFor, MAX_JSON, MAX_LINK_TOKEN, MAX_TOKEN, pack } from "./codec";
import { rulesNote } from "./core";
import { sampleRun } from "./fixtures";
import { pictureSvg, STATEMENT } from "./picture";
import type { Run, Strategy } from "./run";
import { type Box, deleteRun, KEY, listRuns, MAX_SAVED, saveRun } from "./store";
import { checkRun, MAX_ROLLS } from "./validate";

const strategies = Object.values(
  import.meta.glob<Strategy>("../../../strategies/*.json", { eager: true, import: "default" }),
);

// The tests break runs on purpose, so they need a run with no types.
// biome-ignore lint/suspicious/noExplicitAny: see above
type Loose = Record<string, any>;

/** The reason a token is refused; fails if it is accepted. */
async function refusal(token: string) {
  const decoded = await decodeRun(token);
  if (decoded.ok) throw new Error("it was accepted");
  expect(decoded).not.toHaveProperty("run");
  return decoded.reason;
}

/** The sample run with something wrong in it, packed with a good checksum. */
const tampered = (change: (run: Loose) => void) => {
  const run = structuredClone(sampleRun) as unknown as Loose;
  change(run);
  return pack(JSON.stringify(run));
};

describe("round trips", () => {
  test("every shipped strategy, and play by hand", async () => {
    expect(strategies).toHaveLength(5);
    for (const strategy of [...strategies, null]) {
      const run: Run = { ...sampleRun, strategy };
      expect(await decodeRun(await encodeRun(run))).toEqual({ ok: true, run });
    }
  });

  test("hand actions, and space around a pasted token", async () => {
    const run: Run = {
      ...sampleRun,
      overrides: [
        { roll: 2, actions: [{ action: "set_bet", bet: "come_odds", number: 6, amount: 25 }] },
        { roll: 18, actions: [{ action: "refill" }] },
      ],
    };
    expect(await decodeRun(`  ${await encodeRun(run)}\n`)).toEqual({ ok: true, run });
  });

  test("a run from before buy, lay and the middle bets still opens", async () => {
    const { commission, hardways_on_come_out, ...settings } = sampleRun.settings;
    const old = { ...sampleRun, format: 2, core: "0.4.0", settings };
    expect(await decodeRun(await pack(JSON.stringify(old)))).toEqual({
      ok: true,
      run: { ...sampleRun, core: "0.4.0" },
    });
  });

  test("an old run cannot hold a new bet or a new setting", async () => {
    const { commission, hardways_on_come_out, ...settings } = sampleRun.settings;
    const action = { action: "set_bet", bet: "buy", number: 4, amount: 20 };
    const old = { ...sampleRun, format: 2, settings, overrides: [{ roll: 1, actions: [action] }] };
    expect(await refusal(await pack(JSON.stringify(old)))).toContain("bet is not one");
    const both = { ...sampleRun, format: 2 };
    expect(await refusal(await pack(JSON.stringify(both)))).toContain("field");
  });

  test("the longest run fits a file but is judged for a link by its size", async () => {
    // Dice that do not compress well.
    let n = 7;
    const dice = Array.from({ length: MAX_ROLLS * 2 }, () => {
      n = (n * 48271) % 2147483647;
      return (n % 6) + 1;
    }).join("");
    const token = await encodeRun({ ...sampleRun, dice });
    expect(token.length).toBeLessThan(MAX_TOKEN);
    expect((await decodeRun(token)).ok).toBe(true);
    expect(linkFor("x".repeat(MAX_LINK_TOKEN + 1), "https://example.test/")).toBeNull();
    expect(linkFor("run1.a.b", "https://example.test/craps/")).toBe(
      "https://example.test/craps/#run1.a.b",
    );
  });

  test("will not write a run it would refuse to read", async () => {
    await expect(encodeRun({ ...sampleRun, dice: "7" })).rejects.toThrow("run.dice");
  });
});

describe("damaged, edited or oversized input", () => {
  test("cut short, altered or not a run", async () => {
    const token = await encodeRun(sampleRun);
    const last = token.at(-5);
    const altered = `${token.slice(0, -5)}${last === "A" ? "B" : "A"}${token.slice(-4)}`;
    for (const bad of [
      token.slice(0, -10),
      altered,
      token.replace(/\.[0-9a-f]{8}\./, ".00000000."),
    ]) {
      expect(await refusal(bad)).toContain("damaged");
    }
    for (const bad of ["", "hello", "{}", JSON.stringify(sampleRun)]) {
      expect(await refusal(bad)).toBe("It is not a craps run.");
    }
    expect(await refusal(token.replace("run1.", "run2."))).toContain("newer version");
  });

  test("good checksum over bad contents", async () => {
    expect(await refusal(await pack("{not json"))).toContain("damaged");
    expect(await refusal(await pack("[1]"))).toContain("run is not an object");
    expect(await refusal(await pack("[".repeat(100_000)))).toContain("damaged");
  });

  test.each<[string, (run: Loose) => void]>([
    ["newer version", (r) => (r.format = 4)],
    ["run.settings.commission is missing", (r) => delete r.settings.commission],
    ["run.settings.hardways_on_come_out is missing", (r) => delete r.settings.hardways_on_come_out],
    ["run has a field", (r) => (r.results = [1000])],
    ["run.seed is missing", (r) => delete r.seed],
    ["run.dice is not written", (r) => (r.dice = "37")],
    ["run.dice is not written", (r) => (r.dice = "123")],
    ["run.dice is too long", (r) => (r.dice = "1".repeat(MAX_ROLLS * 2 + 2))],
    ["run.core", (r) => (r.core = "latest")],
    ["starting_bankroll is not a whole", (r) => (r.settings.starting_bankroll = 10.5)],
    ["max_bet is not a whole", (r) => (r.settings.max_bet = 1e12)],
    ["field_pays", (r) => (r.settings.field_pays = "reno")],
    ["run.settings has a field", (r) => (r.settings.house = 0)],
    ["strategy.name is too long", (r) => (r.strategy.name = "x".repeat(61))],
    ["strategy.name has hidden", (r) => (r.strategy.name = "a\u202eb")],
    ["counters has a name", (r) => (r.strategy.counters = JSON.parse('{"__proto__": 1}'))],
    ["want[0].spot", (r) => (r.strategy.rules[0].want[0].spot = "hardway")],
    ["hand actions", (r) => (r.overrides = [{ roll: 19, actions: [] }])],
    [
      "hand actions",
      (r) =>
        (r.overrides = [
          { roll: 3, actions: [] },
          { roll: 3, actions: [] },
        ]),
    ],
    [
      "actions[0].bet is missing",
      (r) => (r.overrides = [{ roll: 1, actions: [{ action: "set_bet" }] }]),
    ],
  ])("refuses: %s", async (reason, change) => {
    expect(await refusal(await tampered(change))).toContain(reason);
  });

  test("a __proto__ key is just an unknown field", () => {
    const value = JSON.parse(`{"__proto__": {"a": 1}, ${JSON.stringify(sampleRun).slice(1)}`);
    expect(checkRun(value)).toEqual({ ok: false, reason: expect.stringContaining("field") });
  });

  test("too much, before or after unpacking", async () => {
    expect(await refusal("run1.".padEnd(MAX_TOKEN + 1, "A"))).toContain("too large");
    const bomb = await pack(" ".repeat(MAX_JSON * 20));
    expect(bomb.length).toBeLessThan(MAX_TOKEN);
    expect(await refusal(bomb)).toContain("too large");
  });
});

test("other rules are said, not replayed quietly", () => {
  expect(rulesNote(sampleRun)).toBeNull();
  expect(rulesNote({ ...sampleRun, rules_version: 2 })).toContain("not be the same run");
});

describe("saves on the device", () => {
  function memory(start?: string) {
    const items = new Map(start === undefined ? [] : [[KEY, start]]);
    const box: Box = () => ({
      getItem: (key) => items.get(key) ?? null,
      setItem: (key, value) => void items.set(key, value),
      removeItem: (key) => void items.delete(key),
    });
    return { box, items };
  }

  test("save, list and delete", async () => {
    const { box } = memory();
    const token = await encodeRun(sampleRun);
    expect(saveRun(box, token, 1)).toBeNull();
    expect(saveRun(box, token, 2)).toContain("already saved");
    const listed = await listRuns(box);
    if (!Array.isArray(listed)) throw new Error(listed.problem);
    expect(listed).toMatchObject([{ saved: 1, decoded: { ok: true, run: sampleRun } }]);
    expect(deleteRun(box, listed[0]?.id ?? "")).toBeNull();
    expect(await listRuns(box)).toEqual([]);
  });

  test("a damaged entry is listed with its reason, beside the good ones", async () => {
    const good = await encodeRun(sampleRun);
    const { box } = memory(
      JSON.stringify([
        { id: "a", saved: 1, token: "nonsense" },
        { id: "b", saved: 2, token: good },
      ]),
    );
    expect(await listRuns(box)).toMatchObject([
      { id: "a", decoded: { ok: false } },
      { id: "b", decoded: { ok: true } },
    ]);
  });

  test("an unreadable list is reported and left as it was", async () => {
    for (const stored of ["{", "{}", "[1]", "[null]"]) {
      const { box, items } = memory(stored);
      expect(await listRuns(box)).toHaveProperty("problem");
      expect(saveRun(box, "t")).toContain("cannot be read");
      expect(items.get(KEY)).toBe(stored);
    }
  });

  test("full, blocked, or at the limit", async () => {
    const blocked: Box = () => {
      throw new Error("SecurityError");
    };
    expect(await listRuns(blocked)).toHaveProperty("problem");
    const full: Box = () => ({
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {},
    });
    expect(saveRun(full, "t")).toContain("full or blocked");
    const many = Array.from({ length: MAX_SAVED }, (_, i) => ({
      id: `${i}`,
      saved: i,
      token: `${i}`,
    }));
    expect(saveRun(memory(JSON.stringify(many)).box, "t")).toContain("Delete one first");
  });
});

describe("result picture", () => {
  const svg = pictureSvg({
    results: fakeRun,
    title: '<img src=x onerror="a()"> & co',
  });

  test("carries the whole statement", () => {
    for (const sentence of STATEMENT.split(/(?<=\.) /)) expect(svg).toContain(`>${sentence}<`);
    expect(svg).toContain("Chips added 1,000");
    expect(svg).toContain("lowered to the table maximum");
  });

  test("escapes a name from someone else's run", () => {
    expect(svg).not.toContain("<img");
    expect(svg).toContain("&lt;img src=x");
    expect(svg).toContain("&amp; co");
  });
});
