/**
 * The house edge of a bet, from the core (rules-core, docs/craps-boundary.md). The page keeps no
 * table of edges and does no working of its own (ADR 0004); edge.test.ts holds these against the
 * ones spec §4 prints.
 */
import type { Settings } from "../share/run";
import { type BetId, expectedLoss } from "./core";

/**
 * Expected loss per chip of an `amount` on the spot, each time it is decided. A buy or lay bet's
 * commission is rounded to whole chips, so their edge depends on the amount.
 */
export const houseEdge = (settings: Settings, bet: BetId, amount: number) =>
  expectedLoss(settings, bet, amount) / amount;
