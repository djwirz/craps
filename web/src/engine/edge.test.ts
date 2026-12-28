/** The edges the core's rules give, against the ones spec §4 prints. */
import { describe, expect, it } from "vitest";
import spec from "../../../docs/spec.md?raw";
import { BETS } from "../teach/bets";
import { type BetId, newTable } from "./core";
import { houseEdge } from "./edge";

const bet = (kind: BetId["kind"], number: number | null = null) => ({ kind, number });

/** Pays in whole chips on every spot, and 5% of it, or of what it would win laid, is whole. */
const STAKE = 600;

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
      expect(houseEdge(settings(), id, STAKE), `${id.kind} ${id.number}`).toBeCloseTo(edge, 6);
    }
  });

  it("match for hardways and the one-roll bets", () => {
    const cases: [BetId, number][] = [
      [bet("hardway", 4), 1 / 9],
      [bet("hardway", 10), 1 / 9],
      [bet("hardway", 6), 1 / 11],
      [bet("hardway", 8), 1 / 11],
      [bet("any_seven"), 1 / 6],
      [bet("any_craps"), 1 / 9],
      [bet("two"), 5 / 36],
      [bet("twelve"), 5 / 36],
      [bet("three"), 1 / 9],
      [bet("eleven"), 1 / 9],
    ];
    for (const [id, edge] of cases) {
      expect(houseEdge(settings(), id, STAKE), `${id.kind} ${id.number}`).toBeCloseTo(edge, 6);
    }
  });

  it("count the commission on buy and lay, paid either way", () => {
    const onWin = { ...settings(), commission: "on_win" as const };
    const percent = (s: typeof onWin | ReturnType<typeof settings>, id: BetId) =>
      (houseEdge(s, id, STAKE) * 100).toFixed(1);
    for (const n of [4, 5, 6, 8, 9, 10]) {
      expect(percent(settings(), bet("buy", n)), `buy ${n}`).toBe("5.0");
    }
    expect([4, 5, 6].map((n) => percent(settings(), bet("lay", n)))).toEqual(["2.5", "3.3", "4.2"]);
    for (const kind of ["buy", "lay"] as const) {
      expect([4, 5, 6].map((n) => percent(onWin, bet(kind, n)))).toEqual(["1.7", "2.0", "2.3"]);
    }
    // The commission is at least 1, so a small bet costs more, as the page says.
    expect(houseEdge(settings(), bet("buy", 4), 5)).toBeCloseTo(0.2, 6);
  });

  it("are nothing on odds", () => {
    for (const id of [
      bet("pass_odds"),
      bet("dont_pass_odds"),
      bet("come_odds", 8),
      bet("dont_come_odds", 4),
    ]) {
      expect(houseEdge(settings(), id, STAKE), id.kind).toBeCloseTo(0, 6);
    }
  });

  it("are the same for a Come bet once it has a number", () => {
    for (const number of [4, 5, 6, 8, 9, 10]) {
      expect(houseEdge(settings(), bet("come", number), STAKE), `come ${number}`).toBeCloseTo(
        7 / 495,
        6,
      );
      expect(
        houseEdge(settings(), bet("dont_come", number), STAKE),
        `don't come ${number}`,
      ).toBeCloseTo(27 / 1925, 6);
    }
  });

  it("follow the field setting", () => {
    expect(
      houseEdge({ ...settings(), field_pays: "pennsylvania" }, bet("field"), STAKE),
    ).toBeCloseTo(1 / 18, 6);
  });

  it("round to what the page and the spec say", () => {
    const percent = (id: BetId) => (houseEdge(settings(), id, STAKE) * 100).toFixed(1);
    expect(BETS.pass.edge).toBe(`about ${percent(bet("pass"))}%`);
    expect(BETS.place_4_10.edge).toBe(`about ${percent(bet("place", 4))}%`);
    expect(spec).toContain(`about ${percent(bet("place", 8))}%`);
  });
});
