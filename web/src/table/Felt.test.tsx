import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PLACE_NUMBERS } from "../view";
import { Felt } from "./Felt";
import { sample } from "./fixtures";
import { betKey, betPosition, HEIGHT, WIDTH } from "./layout";

const html = renderToStaticMarkup(<Felt view={sample} />);

describe("the felt", () => {
  it("draws every number box and named spot", () => {
    for (const n of PLACE_NUMBERS) expect(html).toContain(`data-number-box="${n}"`);
    for (const name of ["COME", "FIELD", "PASS LINE", "ODDS"]) expect(html).toContain(`>${name}<`);
    expect(html).toContain("DON&#x27;T PASS");
    expect(html).toContain("DON&#x27;T COME");
  });

  it("draws one chip for each bet", () => {
    for (const bet of sample.bets) expect(html).toContain(`data-bet="${betKey(bet)}"`);
    expect(html.match(/data-bet=/g)).toHaveLength(sample.bets.length);
  });

  it("gives every bet in the sample its own place on the felt", () => {
    const places = sample.bets.map(betPosition);
    for (const [i, a] of places.entries()) {
      expect(a.x).toBeGreaterThanOrEqual(12);
      expect(a.x).toBeLessThanOrEqual(WIDTH - 12);
      expect(a.y).toBeLessThanOrEqual(HEIGHT - 12);
      // Chips are 24 across, so two closer than that would cover each other.
      for (const b of places.slice(i + 1)) {
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(24);
      }
    }
  });

  it("shows the puck only while there is a point", () => {
    expect(html).toContain('class="puck"');
    const off = renderToStaticMarkup(<Felt view={{ ...sample, point: null }} />);
    expect(off).not.toContain('class="puck"');
  });
});
