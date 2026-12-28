/** A bet as a person says it. */
import type { BetId, Kind } from "./core";

const NAMES: Record<Kind, [string, string]> = {
  pass: ["Pass", ""],
  dont_pass: ["Don't pass", ""],
  pass_odds: ["Pass odds", ""],
  dont_pass_odds: ["Don't pass odds", ""],
  come: ["Come", ""],
  dont_come: ["Don't come", ""],
  come_odds: ["Come", " odds"],
  dont_come_odds: ["Don't come", " odds"],
  place: ["Place", ""],
  field: ["Field", ""],
  buy: ["Buy", ""],
  lay: ["Lay", ""],
  hardway: ["Hard", ""],
  any_seven: ["Any seven", ""],
  any_craps: ["Any craps", ""],
  two: ["Two", ""],
  three: ["Three", ""],
  eleven: ["Eleven", ""],
  twelve: ["Twelve", ""],
};

export function betName({ kind, number }: BetId) {
  const [name, after] = NAMES[kind];
  return `${name}${number === null ? "" : ` ${number}`}${after}`;
}
