import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PLOT, scale } from "./chart";
import { fakeRun } from "./fake";
import { ResultsBody } from "./ResultsBody";
import { ResultsSheet } from "./ResultsSheet";
import { summarize } from "./summary";

describe("the summary", () => {
  it("finds the start, high, low and end, at the first roll that reached each", () => {
    expect(summarize([100, 130, 80, 130, 80, 95])).toEqual({
      start: { roll: 0, chips: 100 },
      high: { roll: 1, chips: 130 },
      low: { roll: 2, chips: 80 },
      end: { roll: 5, chips: 95 },
    });
  });

  it("works before the first roll", () => {
    const start = { roll: 0, chips: 100 };
    expect(summarize([100])).toEqual({ start, high: start, low: start, end: start });
  });
});

describe("the chart's scale", () => {
  it("puts the run's ends and extremes on the edges of the plot", () => {
    const { x, y } = scale(60, 800, 1200);
    expect([x(0), x(60)]).toEqual([PLOT.left, PLOT.right]);
    expect([y(1200), y(800)]).toEqual([PLOT.top, PLOT.bottom]);
  });

  it("draws a run with no rolls or no movement without dividing by zero", () => {
    const { x, y, rollAt } = scale(0, 100, 100);
    expect(x(0)).toBe(PLOT.left);
    expect(y(100)).toBe((PLOT.top + PLOT.bottom) / 2);
    expect(rollAt(200)).toBe(0);
  });

  it("reads the nearest roll, and stays within the run", () => {
    const { x, rollAt } = scale(60, 800, 1200);
    expect(rollAt(x(17) + 1)).toBe(17);
    expect(rollAt(-50)).toBe(0);
    expect(rollAt(9999)).toBe(60);
  });
});

/** The text a person reads, without the tags. */
const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

describe("the results sheet", () => {
  const run = { totalBet: 1234, expectedLoss: 17.4 };
  const shown = text(
    renderToStaticMarkup(<ResultsBody run={{ ...run, bankroll: [500, 650, 420, 480] }} />),
  );

  it("shows the points and passes the totals through", () => {
    for (const part of ["Start 500", "High 650", "Low 420", "End 480"])
      expect(shown).toContain(part);
    expect(shown).toContain("Total money bet 1,234 chips");
    expect(shown).toContain("Expected loss on that money about 17 chips");
  });

  it("marks made-up numbers only when told they are", () => {
    expect(shown).not.toContain("Made-up");
    const sheet = text(renderToStaticMarkup(<ResultsSheet />));
    expect(sheet).toContain("Made-up numbers, not a real run.");
  });

  it("carries the statement, word for word", () => {
    expect(text(renderToStaticMarkup(<ResultsSheet />))).toContain(
      "Play money. No strategy changes the house edge of any bet. One run is mostly luck.",
    );
  });

  it("draws a run with no rolls", () => {
    const html = renderToStaticMarkup(
      <ResultsBody run={{ bankroll: [1000], totalBet: 0, expectedLoss: 0 }} />,
    );
    expect(html).not.toContain("NaN");
    expect(text(html)).toContain("under 1 chip");
  });

  it("is fed a sample that starts at the default bankroll", () => {
    expect(fakeRun.bankroll[0]).toBe(1000);
  });
});
