/** Chips added by a free refill when a bet did not fit (spec §5). */
export interface Refill {
  /** The first roll whose bankroll includes them. */
  roll: number;
  chips: number;
}

/** A flat or Place bet booked at the table maximum because the strategy asked for more (spec §4). */
export interface LoweredBet {
  roll: number;
  /** The bet's name as shown, such as "Place 6". */
  bet: string;
  asked: number;
  placed: number;
}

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
  /** Commission taken on buy and lay bets. */
  commission: number;
  /** In roll order; empty if the run never needed any. */
  refills: Refill[];
  /** One entry for each time, in roll order. */
  lowered: LoweredBet[];
}
