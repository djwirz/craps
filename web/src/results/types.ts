/**
 * What the results sheet shows, and nothing else. The core fills it later; the page works out no
 * rules (ADR 0004). Amounts are in chips.
 */
export interface RunResults {
  /**
   * The starting bankroll, then the bankroll after each roll, so there is always at least one value.
   * It counts the chips on the table too (our choice; the spec is silent), so that placing a bet
   * does not look like a loss.
   */
  bankroll: [number, ...number[]];
  /** Total money bet over the run. The core decides what it counts. */
  totalBet: number;
  /** The expected loss for that money. Passed in: the page knows no house edge. */
  expectedLoss: number;
}
