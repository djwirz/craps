# craps-lab: spec

Status: Draft, not reviewed by the owner · Date: 2026-12-28 · Name: working name (§11)

## 1. Problem
Named craps strategies are described loosely, in scattered places, and are hard to follow at a table. This is a lab for them: pick one, watch it play on play money, be told the next bet and why, and see how the bankroll moves over many rolls, without anyone risking anything. It also shows honestly what a strategy cannot do: change the house edge.

It is its own app, separate from the crapless craps game (ADR 0002).

## 2. Non-goals (v1)
- Real money, purchases, prizes or anything of value (ADR 0003).
- A server, accounts, shared tables, other players or chat (ADR 0002).
- Advice about real-money play, or any suggestion that a strategy wins.
- Dice setting or dice control. Fair random dice cannot model it.
- Loading user-written code. Strategies are data (ADR 0005).
- An editor for building strategies in the page.
- Don't pass, laid odds, buy, lay, hardways and proposition bets in slice 1.
- Crapless rules.

## 3. Appetite
- **Time:** several sessions; more than a weekend. Each slice in §9 is a fair place to stop.
- **Money:** free tiers.
- **If time runs short, cut in this order:** result pictures, share links, comparing two strategies, many-run results. **Never cut:** correct payouts, reproducible runs, the house-edge statement.

## 4. Rules (v1)
Source: [Wizard of Odds, craps](https://wizardofodds.com/games/craps/basics/). Casinos differ, so pays and limits are table settings.

**Come-out:** 7 and 11 win Pass; 2, 3 and 12 lose it; 4, 5, 6, 8, 9 or 10 becomes the point. A 7 while there is a point is a seven-out and ends the shooter's turn.

| Bet | Wins | Loses | Pays | House edge (per bet resolved) |
|---|---|---|---|---|
| Pass | 7 or 11 on the come-out, or the point repeats before a 7 | 2, 3, 12 on the come-out, or 7 before the point | 1 to 1 | about 1.4% |
| Come | as Pass, from the next roll | as Pass | 1 to 1 | about 1.4% |
| Odds on Pass or Come | with its flat bet | with its flat bet | 4/10: 2 to 1; 5/9: 3 to 2; 6/8: 6 to 5 | none |
| Don't come, before it has a number | 2 or 3 | 7 or 11 | 1 to 1; 12 is a push | about 1.4% |
| Don't come, on a number | 7 | its number | 1 to 1 | (same bet) |
| Place 4 or 10 | the number before a 7 | 7 | 9 to 5 | about 6.7% |
| Place 5 or 9 | the number before a 7 | 7 | 7 to 5 | 4% |
| Place 6 or 8 | the number before a 7 | 7 | 7 to 6 | about 1.5% |
| Field (one roll) | 2, 3, 4, 9, 10, 11, 12 | 5, 6, 7, 8 | 1 to 1; 2 pays 2 to 1; 12 pays 3 to 1 | about 2.8% (about 5.6% if 12 pays 2 to 1) |

**Travelling bets.** A Come or Don't come bet starts without a number. The next point number rolled is where it goes. Strategies can tell a bet with a number from one without.

**Proposed table settings** (the owner's to change, §11):

| Setting | Proposed |
|---|---|
| Minimum / maximum flat and Place bet | 5 / 500 |
| Starting bankroll | 1000 |
| Odds limit | 3x, 4x, 5x the flat bet on 4/10, 5/9, 6/8 |
| Field 2 / 12 | 2 to 1 / 3 to 1 |
| Don't come | 12 pushes |
| Place bets on a come-out | off |
| Come odds on a come-out | off; returned if the Come bet is decided then |

**Amounts.** Chips are whole numbers. A bet that would not pay in whole chips is refused; nothing is rounded in settlement. A strategy asks for an amount and the engine's step rounds it: flat and Place bets up to the next allowed amount (a 5-unit Place 6 becomes 6), odds down to the largest allowed amount under the limit.

**Removing bets.** Pass and Come cannot be removed or reduced once they have a number. A Don't come can be taken down or reduced, but not added to. Odds and Place bets can change between rolls.

**Field** settles on every roll: stake and winnings come back, or the stake is lost. A strategy that wants it again places it again.

**No shooter line bet is required.** There is one bettor and no dice to hold, so a strategy may sit a come-out out.

**Turns.** The lab has one bettor. A new "shooter" starts after each seven-out, for strategies that care.

## 5. Invariants and failure modes
1. **Chips add up:** every chip is in the bankroll or on the table; the total changes only by what the house pays or collects on a roll.
2. **Settled once:** each roll settles each bet at most once.
3. **Right pay:** every bet pays what §4 and the settings say.
4. **Same dice, same result:** the same dice, settings, strategy and hand actions give the same run.
5. **Dice don't listen:** the dice never depend on the bets, the strategy or the bankroll.

| Failure | What happens |
|---|---|
| A strategy wants more than the bankroll holds | The run stops and says which bet could not be made and why. |
| A strategy asks for a bet that is not allowed now | The engine refuses it; the run stops and reports it. A shipped strategy that does this is a bug. |
| A saved run is opened with different rules | The page says the rules version differs and does not present the replay as the same run. |
| A share link is damaged or edited | It is refused with a reason; nothing is half-loaded. A link proves nothing: anyone can write one. |
| The page is closed during a run | The last saved run stays on the device; an unsaved one is lost. |
| A long batch of runs | It runs off the main thread, shows progress and can be cancelled. |

## 6. Architecture
```
 static page (TypeScript)
   strategy files (data) ─┐
   seeded dice ───────────┼─▶ Rust core as WebAssembly: rules, observe, decide
   hand actions ──────────┘        (in a worker for batches)
   device storage, share link after #
```
- **Rules and decisions** live in the Rust core, pure functions (ADR 0004). The page holds no rules.
- **Strategies are data** (ADR 0005). One `decide` serves "explain the next bet", auto-play, manual roll and batches. See [strategies.md](strategies.md).
- **Dice** come from a seeded generator, and the faces thrown are what a run records (ADR 0006).
- **Page:** phone first. Controls and tokens from parts-bin (`@djwirzz/components`, `@djwirzz/tokens`), at current versions checked when slice 1 starts. The felt, chips, dice and bankroll chart are local SVG.
- **Hosting:** any free static host (§11).

**Playing a run**
- **Step:** the page shows what the strategy would bet now and why. The person accepts it or bets something else, then rolls.
- **Auto-bet:** the strategy's bets are placed; the person taps to roll.
- **Auto-play:** bets and rolls, at a chosen speed, with pause.
- **Stop:** after a number of rolls (200 by default), at a bankroll above or below a line, or when a bet cannot be made. Stop rules are the person's settings, not part of the strategy.

**Results**
- One run: bankroll against roll, with the start, high, low and end, total money bet, and the expected loss for that money.
- Many runs: the same strategy over many seeds: the middle result, the spread, how often it went broke, money bet and expected loss. Sample curves only, not every run's.
- Comparing: two strategies on the same dice, plus their differences over many seeds. They must be at the same table settings, and the money each has at risk is shown.
- Saving on the device; sharing as a link or a picture.

**The statement.** Wherever results appear, and in any shared picture: "Play money. No strategy changes the house edge of any bet. One run is mostly luck." A strategy changes how much is at risk, on which bets, and how widely results swing.

## 7. Observability
No server, so no logs, and no analytics. An error is shown on screen with the run's data (seed, settings, strategy, roll number) so it can be copied into a bug report and replayed.

## 8. Testing and CI
There is no second implementation to check the craps rules against, so:
- **Unit:** every bet against every total, on and off the come-out, including travelling bets.
- **Exact math:** each bet's house edge, computed by enumerating dice through the engine, matches the published fractions.
- **Property:** random actions keep invariants 1 and 2; an offered amount is accepted.
- **Strategies:** for each shipped strategy, a hand-written dice list covering its turns (a Don't come travelling and falling, a fourth hit, an unfinished count), with the expected bets after each roll, read by a person.
- **Determinism:** the same inputs give the same run, natively and in WebAssembly.
- **End to end:** pick a strategy, run it, open its share link.
- **CI on every change** once there is a remote: format, lint, types, tests, build, secret scanning.

## 9. Slice plan
The core work happens in `rules-core`, under its own spec and ADRs; its spec currently rules out new games' rules, so that needs amending there first.

1. **Five strategies run.** Done when pass, come, odds, place, don't come and field are in the core, and the Arnold, Three Point Molly, Iron Cross, The 111 and 5-Count each play 200 rolls in the page on a phone, ending in a bankroll line. In three changes:
   - 1a. Rules in the core: those bets, house edges, property tests.
   - 1b. Strategy data, `observe` and `decide`, seeded dice, the five strategies and their dice-list tests; a release.
   - 1c. The page: pick, run, chart, the statement.
2. **Step mode:** next bet and why, manual roll, auto-play with pause and speed, hand bets, stop rules.
3. **Keep and share:** recorded dice, saves on the device, share link, result picture.
4. **Many runs and comparing** in a worker, with timings written down.
5. **More bets as strategies need them:** don't pass and laid odds, then buy and lay, then hardways and propositions.

Later, not planned here: a shared craps table with a server.

## 10. Acceptance criteria (v1 "done": slices 1 to 4)
1. The page works on a current iPhone and Android phone with no install or sign-up.
2. The five strategies run, and each roll can be explained.
3. A share link reproduces the same run, bet for bet.
4. Exact-math, property, strategy and determinism tests run in CI.
5. The statement is on every results screen and shared picture.
6. ADRs for every expensive decision.

## 11. Open decisions (the owner's)
| # | Question | Notes, and a recommendation where there is one |
|---|---|---|
| 1 | Name of the app and repo | "craps-lab" is a placeholder. |
| 2 | Is this fun-first, or deliberate portfolio work? | It decides how much polish, seam and tooling is worth it, and whether "don't add a tool to show a skill" applies. |
| 3 | Commission rounding on buy and lay bets | Not needed before slice 5. Choices: on wins only, rounded down, at least 1 (recommended); only amounts that divide evenly; count in cents. |
| 4 | Table defaults (§4) | Minimum, maximum, bankroll, odds limit, field 12 pay, don't bar, come-out defaults, and which of these a person can change. |
| 5 | Which Iron Cross | Proposed: field and Place 5, 6, 8, no Pass line. Another published version adds Pass with 2x odds and drops the field after four hits. |
| 6 | What 5-Count bets once the count is done | The method says when to bet, not what. Proposed: Place 6 and 8, one unit each. Come bets with odds is the other common answer. |
| 7 | The 111 after its fourth hit | The source says to use any collect-and-press system. Proposed: hold 110 inside and collect. |
| 8 | Public repo, licence and host | GitHub Pages or another free static host. |
| 9 | Should laid odds and don't pass come earlier? | None of the five needs them. |
