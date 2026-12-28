/**
 * What the felt draws, and nothing else. The page holds no rules (ADR 0004): later the core's
 * output is turned into this. Spot names are the ones in docs/strategies.md.
 */
export const PLACE_NUMBERS = [4, 5, 6, 8, 9, 10] as const;
export type PlaceNumber = (typeof PLACE_NUMBERS)[number];

export const HARD_NUMBERS = [4, 6, 8, 10] as const;
export type HardNumber = (typeof HARD_NUMBERS)[number];
export const ONE_ROLL = ["any_seven", "any_craps", "two", "three", "eleven", "twelve"] as const;
export type OneRoll = (typeof ONE_ROLL)[number];

export type Bet = {
  chips: number;
  /** Set on a bet booked at the table maximum: what the strategy asked for (spec §4). */
  asked?: number;
} & (
  | { spot: "pass" | "dont_pass" | "field" }
  /** With no number, the bet is still travelling. */
  | { spot: "come" | "dont_come"; number?: PlaceNumber }
  | { spot: "place" | "buy" | "lay"; number: PlaceNumber }
  | { spot: "hardway"; number: HardNumber }
  | { spot: OneRoll }
  /** Odds behind (or laid against) a line bet. */
  | { spot: "odds"; on: "pass" | "dont_pass" }
  | { spot: "odds"; on: "come" | "dont_come"; number: PlaceNumber }
);

export type Face = 1 | 2 | 3 | 4 | 5 | 6;

export interface TableView {
  point: PlaceNumber | null;
  bets: Bet[];
  dice: [Face, Face];
  bankroll: number;
  chipValues: number[];
  /** The totals printed in the field. */
  fieldNumbers: number[];
}
