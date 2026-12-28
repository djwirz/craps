import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import spec from "../../../docs/spec.md?raw";
import { BET_IDS, BETS, betText, DEFAULT_RULES } from "./bets";
import { HowToPlay } from "./HowToPlay";
import { StrategyPicker } from "./StrategyPicker";
import { STRATEGIES } from "./strategies";

/** The rows of the first table in spec §4 whose header starts with "Bet" and has a house edge. */
function specTable(): string[][] {
  const lines = spec.split("\n");
  const head = lines.findIndex((line) => line.startsWith("| Bet | Wins | Loses | Pays |"));
  const rows: string[][] = [];
  for (const line of lines.slice(head + 2)) {
    if (!line.startsWith("|")) break;
    rows.push(
      line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim()),
    );
  }
  return head < 0 ? [] : rows;
}

/** As a reader sees it: tags out, the escapes React writes turned back. */
const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, "|")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&");

describe("How to play", () => {
  const html = renderToStaticMarkup(<HowToPlay />);

  it("shows the spec's bet table: every bet, how it wins and loses, its pays and edge", () => {
    const shown = BET_IDS.map((id) => {
      const { name, wins, loses, pays, edge } = BETS[id];
      return [name, wins, loses, pays, edge];
    });
    expect(shown).toEqual(specTable());

    for (const [i, id] of BET_IDS.entries()) {
      const start = html.indexOf(`data-bet-text="${id}"`);
      const section = text(html.slice(start, html.indexOf("</section>", start)));
      for (const cell of specTable()[i] ?? []) expect(section, id).toContain(`|${cell}|`);
    }
  });

  it("says where houses differ", () => {
    expect(text(html)).toContain("Where casinos differ");
    expect(BETS.field.houses).toContain("Pennsylvania");
    expect(BETS.dont_pass.houses).toContain("bar 2");
  });
});

describe("a table with other rules", () => {
  const rules = { ...DEFAULT_RULES, field_pays: "pennsylvania", barred: 2 } as const;
  const shown = text(renderToStaticMarkup(<HowToPlay rules={rules} />));

  it("words the bets as this table has them", () => {
    expect(betText("field", rules).pays).toBe("1 to 1; 2 and 12 pay 2 to 1");
    expect(betText("dont_pass", rules).wins).toBe("3 or 12 on the come-out, or 7 before the point");
    expect(betText("dont_come", rules).pays).toBe("1 to 1; 2 pushes");
    expect(shown).toContain("This table pushes on 2.");
    expect(shown).toContain("about 5.6% on this table");
    expect(shown).not.toContain("12 pushes");
  });
});

describe("the bets in the More bets sheet", () => {
  it("say what each setting does to them", () => {
    const rules = { ...DEFAULT_RULES, commission: "on_win", hardways_on_come_out: false } as const;
    expect(betText("buy", DEFAULT_RULES).houses).toContain("Off on a come-out");
    expect(betText("lay", DEFAULT_RULES).houses).toContain("On, on a come-out");
    expect(betText("buy", rules).houses).toContain("only on a win");
    expect(betText("hard_4_10", DEFAULT_RULES).houses).toContain("This table has them on.");
    expect(betText("hard_6_8", rules).houses).toContain("This table has them off.");
  });
});

describe("the strategy picker", () => {
  const html = renderToStaticMarkup(<StrategyPicker chosen={null} onChoose={() => {}} />);
  const shown = text(html);

  it("lists the five from their files, each with a summary and its bets", () => {
    expect(STRATEGIES.map((s) => s.id)).toEqual([
      "arnold",
      "three-point-molly",
      "iron-cross",
      "the-111",
      "five-count",
    ]);
    for (const s of STRATEGIES) {
      expect(s.summary, s.id).not.toBe("");
      expect(s.bets.length, s.id).toBeGreaterThan(0);
      for (const line of [s.name, ...s.reasons, ...s.choices]) expect(shown).toContain(line);
    }
  });

  it("names the bets each one uses", () => {
    const bets = Object.fromEntries(STRATEGIES.map((s) => [s.id, [...s.bets].sort()]));
    expect(bets).toEqual({
      arnold: ["come", "dont_come", "pass"],
      "three-point-molly": ["come", "odds", "pass"],
      "iron-cross": ["field", "place_5_9", "place_6_8"],
      "the-111": ["place_4_10", "place_5_9", "place_6_8"],
      "five-count": ["come", "odds"],
    });
  });

  it("says the edge does not change, and warns about The 111 only", () => {
    expect(shown).toContain("No strategy changes the house edge of any bet.");
    expect(STRATEGIES.filter((s) => s.warning).map((s) => s.id)).toEqual(["the-111"]);
    expect(shown).toContain("could not cover a bet before 200 rolls");
  });

  it("links nowhere", () => {
    expect(html).not.toContain("href");
  });
});
