import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { TableView } from "../view";
import { Felt } from "./Felt";
import { sample, script } from "./fixtures";
import { betKey } from "./layout";
import { arrivals, leaving, mark, news, type Table } from "./roll";

const table = (n: number): Table => {
  const found = script[n];
  if (!found) throw new Error(`no step ${n}`);
  return found;
};
const draw = ({ view, roll }: Table) => renderToStaticMarkup(<Felt view={view} roll={roll} />);
const chips = (view: TableView) => view.bankroll + view.bets.reduce((sum, b) => sum + b.chips, 0);

describe("the scripted throws", () => {
  // The script is written by hand, so its sums are checked (spec §5, invariant 1).
  it("keep the chips adding up", () => {
    let total = chips(sample);
    for (const { view, roll } of script.slice(1)) {
      for (const s of roll?.settlements ?? []) {
        if (s.outcome === "win") total += s.paid;
        if (s.outcome === "lose") total -= s.bet.chips;
      }
      expect(chips(view), `roll ${roll?.number}`).toBe(total);
    }
  });

  it("settle only bets that were on the table", () => {
    for (let n = 1; n < script.length; n++) {
      const before = new Map(table(n - 1).view.bets.map((b) => [betKey(b), b.chips]));
      for (const { bet } of table(n).roll?.settlements ?? []) {
        expect(before.get(betKey(bet)), `roll ${n}: ${betKey(bet)}`).toBe(bet.chips);
      }
    }
  });
});

describe("what a throw says", () => {
  it("writes the call and the money in words", () => {
    expect(news(table(0))).toBe("Tap Roll, or flick the dice up.");
    expect(news(table(2))).toBe("Rolled 6: point made. You won 84, lost 40.");
    expect(news(table(3))).toBe("Rolled 5: the point is 5. Nothing won or lost.");
    expect(news(table(5))).toBe("Rolled 7: seven out. You won 40, lost 540.");
  });

  it("signs or words every result, so colour is never the only cue", () => {
    const bet = { spot: "pass", chips: 10 } as const;
    expect(mark({ bet, outcome: "win", paid: 12 }).text).toBe("+12");
    expect(mark({ bet, outcome: "lose" }).text).toBe("−10");
    expect(mark({ bet, outcome: "push" }).text).toBe("push");
    expect(mark({ bet, outcome: "returned" }).text).toBe("back");
    expect(mark({ bet, outcome: "moved", to: 8 }).text).toBe("to 8");
  });

  it("marks each settled bet on the felt and says it to a screen reader", () => {
    const html = draw(table(2));
    expect(html.match(/data-mark=/g)).toHaveLength(5);
    expect(html).toContain('class="mark win"');
    expect(html).toContain('class="mark lose"');
    expect(html).toContain("Last roll: pass +10, odds pass +60, dont pass −10");
    expect(draw(table(0))).not.toContain("data-mark");
  });
});

describe("chips on a result", () => {
  it("sends lost chips to the house and clears the bet", () => {
    const gone = leaving(table(5)).filter((c) => c.to === "house");
    expect(gone.reduce((sum, c) => sum + c.amount, 0)).toBe(540);
    expect(draw(table(5))).not.toContain("data-bet=");
  });

  it("brings back the winnings, and the stake only if the bet came down", () => {
    // Pass stays up; its odds come down.
    const amounts = (key: string) =>
      leaving(table(2))
        .filter((c) => betKey(c.bet) === key)
        .map((c) => c.amount);
    expect(amounts("pass")).toEqual([10]);
    expect(amounts("odds-pass")).toEqual([50, 60]);
  });

  it("slides a travelling bet to its number", () => {
    expect([...arrivals(table(1)).keys()]).toEqual(["come-8", "dont_come-8"]);
    expect(draw(table(1))).toContain('class="arrive"');
  });
});

describe("a bet lowered to the table maximum", () => {
  it("says so on that bet, with what was asked (spec §4)", () => {
    const html = draw(table(3));
    expect(html).toContain("TABLE MAX");
    expect(html).toMatch(/>asked (<!-- -->)?600</);
    expect(html).toContain("place 8 498 at the table maximum, asked 600");
    expect(draw(table(2))).not.toContain("TABLE MAX");
  });
});
