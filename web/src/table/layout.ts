/** Where things sit on the felt, in SVG units. */
import { type Bet, ONE_ROLL, PLACE_NUMBERS, type PlaceNumber } from "../view";

export const WIDTH = 360;
export const HEIGHT = 440;

export const COLUMN = 58;
export const columnLeft = (n: PlaceNumber) => 6 + PLACE_NUMBERS.indexOf(n) * COLUMN;
const columnMiddle = (n: PlaceNumber) => columnLeft(n) + COLUMN / 2;

/** The number boxes, top to bottom: don't come, the number, come, place. */
export const BOX = { top: 4, dontCome: 4, number: 46, come: 80, place: 118, bottom: 156 };

export interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}
export const AREAS = {
  dont_come: { x: 6, y: 164, w: 100, h: 74 },
  come: { x: 110, y: 164, w: 160, h: 74 },
  /** Opens the bets that are not drawn on the felt: buy, lay, hardways and one-roll. */
  more: { x: 274, y: 164, w: 80, h: 74 },
  field: { x: 6, y: 244, w: 348, h: 66 },
  dont_pass: { x: 6, y: 316, w: 348, h: 36 },
  pass: { x: 6, y: 356, w: 348, h: 42 },
  odds: { x: 6, y: 402, w: 348, h: 34 },
} satisfies Record<string, Area>;

/** Whether a bet has a spot of its own on the felt; the rest are in the More bets sheet. */
export const onFelt = (bet: Bet) =>
  bet.spot !== "buy" &&
  bet.spot !== "lay" &&
  bet.spot !== "hardway" &&
  !(ONE_ROLL as readonly string[]).includes(bet.spot);

/** Where the chips of every bet in the sheet are shown together. */
export const MORE_CHIP = { x: AREAS.more.x + AREAS.more.w / 2, y: AREAS.more.y + 48 };

/** A flat bet sits left of the middle of its zone, and its odds right of it. */
const SIDE = 13;

export function betPosition(bet: Bet): { x: number; y: number } {
  switch (bet.spot) {
    case "buy":
    case "lay":
    case "hardway":
    case "any_seven":
    case "any_craps":
    case "two":
    case "three":
    case "eleven":
    case "twelve":
      return MORE_CHIP;
    case "pass":
      return { x: 270, y: AREAS.pass.y + 21 };
    case "dont_pass":
      return { x: 270, y: AREAS.dont_pass.y + 18 };
    case "field":
      return { x: 326, y: AREAS.field.y + 33 };
    case "place":
      return { x: columnMiddle(bet.number), y: BOX.place + 23 };
    case "come":
    case "dont_come": {
      if (bet.number === undefined) {
        const area = AREAS[bet.spot];
        return { x: area.x + area.w / 2, y: area.y + 52 };
      }
      const zone = bet.spot === "come" ? BOX.come : BOX.dontCome;
      return { x: columnMiddle(bet.number) - SIDE, y: zone + 23 };
    }
    case "odds": {
      if (!("number" in bet)) {
        return bet.on === "pass"
          ? { x: 270, y: AREAS.odds.y + 17 }
          : { x: 300, y: AREAS.dont_pass.y + 18 };
      }
      const zone = bet.on === "come" ? BOX.come : BOX.dontCome;
      return { x: columnMiddle(bet.number) + SIDE, y: zone + 23 };
    }
  }
}

/** A name for a bet's spot, unique on the felt. */
export function betKey(bet: Bet): string {
  const on = bet.spot === "odds" ? `-${bet.on}` : "";
  const number = "number" in bet && bet.number !== undefined ? `-${bet.number}` : "";
  return `${bet.spot}${on}${number}`;
}
