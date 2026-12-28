/** The edges the core's rules give, against the ones spec §4 prints. */
import { describe, expect, it } from "vitest";
import spec from "../../../docs/spec.md?raw";
import { BETS } from "../teach/bets";
import { type BetId, newTable } from "./core";
import { houseEdge } from "./edge";

const bet = (kind: BetId["kind"], number: number | null = null) => ({ kind, number });

describe("house edges", () => {
  const settings = () => newTable({}).settings;

  it("match the fractions", () => {
    const cases: [BetId, number][] = [
      [bet("pass"), 7 / 495],
      [bet("come"), 7 / 495],
      // Per bet resolved, so the barred 12 is left out.
      [bet("dont_pass"), 27 / 1925],
      [bet("dont_come"), 27 / 1925],
      [bet("place", 4), 1 / 15],
      [bet("place", 10), 1 / 15],
      [bet("place", 5), 1 / 25],
      [bet("place", 9), 1 / 25],
      [bet("place", 6), 1 / 66],
      [bet("place", 8), 1 / 66],
      [bet("field"), 1 / 36],
    ];
    for (const [id, edge] of cases) {
      expect(houseEdge(settings(), id), `${id.kind} ${id.number}`).toBeCloseTo(edge, 6);
    }
  });

  it("are nothing on odds", () => {
    for (const id of [
      bet("pass_odds"),
      bet("dont_pass_odds"),
      bet("come_odds", 8),
      bet("dont_come_odds", 4),
    ]) {
      expect(houseEdge(settings(), id), id.kind).toBeCloseTo(0, 6);
    }
  });

  it("are the same for a Come bet once it has a number", () => {
    for (const number of [4, 5, 6, 8, 9, 10]) {
      expect(houseEdge(settings(), bet("come", number)), `come ${number}`).toBeCloseTo(7 / 495, 6);
      expect(houseEdge(settings(), bet("dont_come", number)), `don't come ${number}`).toBeCloseTo(
        27 / 1925,
        6,
      );
    }
  });

  it("follow the field setting", () => {
    expect(houseEdge({ ...settings(), field_pays: "pennsylvania" }, bet("field"))).toBeCloseTo(
      1 / 18,
      6,
    );
  });

  it("round to what the page and the spec say", () => {
    const percent = (id: BetId) => (houseEdge(settings(), id) * 100).toFixed(1);
    expect(BETS.pass.edge).toBe(`about ${percent(bet("pass"))}%`);
    expect(BETS.place_4_10.edge).toBe(`about ${percent(bet("place", 4))}%`);
    expect(spec).toContain(`about ${percent(bet("place", 8))}%`);
  });
});
