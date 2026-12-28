import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { newTable } from "../engine/core";
import { STATEMENT } from "../share/picture";
import { STRATEGIES } from "../teach/strategies";
import { runBatch } from "./batch";
import { ManyResults } from "./ManyResults";
import { ManyRuns } from "./ManyRuns";

const settings = newTable({}).settings;
const two = STRATEGIES.slice(0, 2).map((s) => s.file);
const shown = (strategies: typeof two) =>
  renderToStaticMarkup(
    <ManyResults
      result={runBatch({ strategies, settings, rolls: 50, runs: 20, batchSeed: "shown" })}
      onOpen={() => {}}
    />,
  );

describe("many runs on screen", () => {
  it("carries the statement", () => {
    expect(
      renderToStaticMarkup(<ManyRuns open onClose={() => {}} chosen={null} settings={settings} />),
    ).toContain(STATEMENT);
  });

  it.each([
    ["one strategy", two.slice(0, 1)],
    ["two", two],
  ])("sets expected loss apart from what happened, for %s", (_, strategies) => {
    const html = shown(strategies);
    expect(html).toContain("Expected, from the house edge");
    expect(html).toContain("What happened in these runs");
    expect(html).toContain("Middle result (median)");
    expect(html).toContain("Ran short");
    expect(html).toContain("Money bet, average a run");
  });

  it("calls neither strategy a winner", () => {
    const text = shown(two).replace(/<[^>]*>/g, " ");
    expect(text).not.toMatch(/\b(win|wins|winner|winning|beats?|better|best|profit)\b/i);
    expect(text).toContain("Neither changes the house edge of any bet.");
  });
});
