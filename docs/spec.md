# craps: spec

Status: Draft, updated with the owner's answers · Date: 2026-12-28

## 1. Problem
A phone-first game of regular craps with play money, which also teaches betting strategies. You can simply play. Or you can pick a named strategy and have it coach you, telling you what to bet where and why, or let it bet and roll by itself, and watch how the bankroll moves. It also shows honestly what a strategy cannot do: change the house edge.

It is a sibling of crapless, in its own repo (ADR 0002). The two are meant to end up working the same way, with shared tables. This app starts solo, with no server.

## 2. Non-goals (v1)
- Real money, purchases, prizes or anything of value (ADR 0003).
- A server, accounts, shared tables, other players or chat. Shared tables are planned after v1 (§9).
- Advice about real-money play, or any suggestion that a strategy wins.
- Dice setting or dice control. Fair random dice cannot model it.
- Loading user-written code. Strategies are data (ADR 0005).
- An editor for building strategies in the page.
- Buy, lay, hardways and proposition bets in slice 1.
- Crapless rules.

## 3. Appetite
- **Time:** several sessions; more than a weekend. Each slice in §9 is a fair place to stop.
- **Money:** free tiers.
- **If time runs short, cut in this order:** result pictures, share links, comparing two strategies, many-run results. **Never cut:** correct payouts, reproducible runs, the house-edge statement.

## 4. Rules (v1)
Sources: [Wizard of Odds, craps](https://wizardofodds.com/games/craps/basics/) and Pennsylvania's [wager](https://www.law.cornell.edu/regulations/pennsylvania/58-Pa-Code-SS-623a-3) and [payout](https://www.law.cornell.edu/regulations/pennsylvania/58-Pa-Code-SS-623a-5) rules. Casinos differ; the defaults follow the common published ones (ADR 0007).

**Come-out:** 7 and 11 win Pass; 2, 3 and 12 lose it; 4, 5, 6, 8, 9 or 10 becomes the point. Don't pass wins on 2 and 3, loses on 7 and 11, and pushes on 12. A 7 while there is a point is a seven-out and ends the shooter's turn.

| Bet | Wins | Loses | Pays | House edge (per bet resolved) |
|---|---|---|---|---|
| Pass | 7 or 11 on the come-out, or the point before a 7 | 2, 3, 12 on the come-out, or 7 before the point | 1 to 1 | about 1.4% |
| Come | as Pass, from the next roll | as Pass | 1 to 1 | about 1.4% |
| Don't pass | 2 or 3 on the come-out, or 7 before the point | 7 or 11 on the come-out, or the point before a 7 | 1 to 1; 12 pushes | about 1.4% |
| Don't come | as Don't pass, from the next roll | as Don't pass | 1 to 1; 12 pushes | about 1.4% |
| Odds on Pass or Come | with its flat bet | with its flat bet | 4/10: 2 to 1; 5/9: 3 to 2; 6/8: 6 to 5 | none |
| Odds laid on Don't pass or Don't come | with its flat bet | with its flat bet | 4/10: 1 to 2; 5/9: 2 to 3; 6/8: 5 to 6 | none |
| Place 4 or 10 | the number before a 7 | 7 | 9 to 5 | about 6.7% |
| Place 5 or 9 | the number before a 7 | 7 | 7 to 5 | 4% |
| Place 6 or 8 | the number before a 7 | 7 | 7 to 6 | about 1.5% |
| Field (one roll) | 2, 3, 4, 9, 10, 11, 12 | 5, 6, 7, 8 | 1 to 1; 2 pays 2 to 1; 12 pays 3 to 1 | about 2.8% (about 5.6% on the Pennsylvania setting) |
| Buy 4, 5, 6, 8, 9 or 10 | the number before a 7 | 7 | 4/10: 2 to 1; 5/9: 3 to 2; 6/8: 6 to 5, less commission | 5% of the bet, paid when the bet is made; about 1.7% to 2.3% when taken only on a win |
| Lay 4, 5, 6, 8, 9 or 10 | 7 before the number | the number | 4/10: 1 to 2; 5/9: 2 to 3; 6/8: 5 to 6, less commission | 4/10: 2.5%; 5/9: about 3.3%; 6/8: about 4.2%, paid when the bet is made; about 1.7% to 2.3% when taken only on a win |
| Hard 4 or 10 | the number as a pair | 7, or the number any other way | 7 to 1 | about 11.1% |
| Hard 6 or 8 | the number as a pair | 7, or the number any other way | 9 to 1 | about 9.1% |
| Any seven (one roll) | 7 | any other total | 4 to 1 | about 16.7% |
| Any craps (one roll) | 2, 3 or 12 | any other total | 7 to 1 | about 11.1% |
| 2 or 12 (one roll) | the number bet | any other total | 30 to 1 | about 13.9% |
| 3 or 11 (one roll) | the number bet | any other total | 15 to 1 | about 11.1% |

"One roll" bets are decided by the next throw. A hardway or a one-roll bet pays "to 1": the stake comes on top. Edges for buy and lay are per chip of the bet, at amounts where 5% comes to whole chips; published figures count the commission as part of the money put down, and so read a little lower.

**Travelling bets.** A Come or Don't come bet starts without a number. The next point number rolled is where it goes. Strategies can tell a bet with a number from one without.

**Table defaults**

| Setting | Default | Where it comes from |
|---|---|---|
| Minimum / maximum flat and Place bet | 5 / 500 | ours, as in crapless |
| Starting bankroll | 1000, refill free | ours, as in crapless |
| Odds limit | 3x, 4x, 5x on 4/10, 5/9, 6/8 | "3-4-5x", what most casinos allow |
| Laid odds limit | 6x the flat bet | the same rule, limiting the win to 5x |
| Field 2 / 12 | 2 to 1 / 3 to 1 (the **Las Vegas** setting) | common there. **Houses differ:** the **Pennsylvania** setting pays 2 to 1 on both, which about doubles the edge |
| Barred on the don'ts | 12 | the common choice; a few places bar 2 |
| Place and buy bets on a come-out | off | usual |
| Come odds on a come-out | off; returned if the Come bet is decided then | usual |
| Don't come odds and lay bets on a come-out | on | usual |
| Hardways on a come-out | on | **houses differ:** on in Las Vegas, off in Atlantic City |
| Commission | 5% of a buy bet, or of a lay bet's possible win, paid when the bet is made and not returned | **houses differ:** many charge it only on a win, which lowers the edge |
| Commission in whole chips | rounded down, at least 1 | a common practice, not a published rule |

Where houses differ, it is a setting a person can change, and the page says so next to the bet. Field has two named choices, Las Vegas (default) and Pennsylvania. Commission is "when the bet is made" (default) or "on a win".

**Amounts.** Chips are whole numbers. A bet that would not pay in whole chips is refused; winnings are never rounded. A strategy asks for an amount and the engine's step rounds it: flat and Place bets up to the next allowed amount (a 5-unit Place 6 becomes 6), odds down to the largest allowed amount under the limit. A flat or Place amount over the table maximum is bet at the largest allowed amount under it (498 for a Place 6 at 500), as a real table would book only the maximum. The page says so on that bet and on the run's results, with what the strategy asked for.

**After a decision.** As at a casino table:
- A winning **Pass** or **Don't pass** bet stays on the line for the next come-out; the winnings, and any odds with their winnings, go to the bankroll.
- A winning **Come** or **Don't come** bet comes down: stake, winnings and odds go back to the bankroll.
- A winning **Place** bet stays up and only the winnings are paid.
- A winning **Buy** or **Lay** bet stays up, and its winnings are paid less the commission, under either setting. Paid when the bet is made, that second charge covers the next decision. Taking a bet down returns no commission.
- A winning **hardway** stays up.
- A winning **one-roll** bet comes down, stake and winnings, as the Field does.
- A losing bet is collected. A pushed bet stays.

**Come odds on a come-out** can be added, changed or taken down then, though they are off. Casinos generally have them off unless the player calls them working ([ReadyBetGo](https://www.readybetgo.com/craps/strategy/craps-working-bets-631.html), [The Art of Craps](https://www.artofcraps.com/craps-bets/the-come-bet/)); v1 has no switch to call them on.

**Removing bets.** Pass and Come cannot be removed or reduced once they have a number. Don't pass and Don't come can be taken down or reduced, but not added to. Odds, Place, Buy, Lay, hardway and one-roll bets can change between rolls. The table minimum and maximum apply to hardways and one-roll bets too.

**Field** settles on every roll: stake and winnings come back, or the stake is lost. A strategy that wants it again places it again.

**No shooter line bet is required in solo play**, so a strategy may sit a come-out out. Shared tables will require one, as casinos and crapless do.

**Turns.** Solo play has one bettor. A new "shooter" starts after each seven-out, for strategies that care.

## 5. Invariants and failure modes
1. **Chips add up:** every chip is in the bankroll or on the table; the total changes only by what the house pays or collects, on a roll or as commission.
2. **Settled once:** each roll settles each bet at most once.
3. **Right pay:** every bet pays what §4 and the settings say.
4. **Same dice, same result:** the same dice, settings, strategy and hand actions give the same run.
5. **Dice don't listen:** the dice never depend on the bets, the strategy or the bankroll.

| Failure | What happens |
|---|---|
| A strategy wants more than the bankroll holds | Not an error: some runs run short. None of that roll's changes are made, and the run pauses, saying which bet did not fit and what was needed. You can add chips (the free refill) and carry on, or end the run; you can also take over by hand. Results show chips added and count them against the outcome. In many-run batches the run ends there and counts as having run short. |
| A strategy asks for a bet that is not allowed now | The engine refuses it; the run stops and reports it. A shipped strategy that does this is a bug. |
| A saved run is opened with different rules | The page says the rules version differs and does not present the replay as the same run. |
| A share link is damaged or edited | It is refused with a reason; nothing is half-loaded. A link proves nothing: anyone can write one. Format and limits: ADR 0009. |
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
- **Hosting:** GitHub Pages, deployed from `main` after CI. Public repo, MIT licence.

**How much it does for you.** One switch, changeable at any time:

| Level | Bets placed by | Rolled by | Explains |
|---|---|---|---|
| Play | you | you | nothing |
| Coach | you (or one tap to accept) | you | what to bet, where, and why |
| Auto bet | the strategy | you | why |
| Full auto | the strategy | the page, at a chosen speed, with pause | why |

In any level a tap on a bet of your own hands control back to you. **Stop rules** (a number of rolls, 200 by default; a bankroll above or below a line; a bet that cannot be made) are your settings, not part of the strategy. They pause full auto and are not part of a run. A line counts the bankroll and what is on the table, on the roll that crosses it. Many runs uses the number of rolls and running short, not the lines (ADR 0011).

**Settings** are kept on the device: full auto's speed (slow, normal, fast), the stop rules, and the table rules where houses differ. Built so far: the field's pays, the barred number, when commission is paid and whether hardways work on a come-out. A run keeps the table rules it began with, so a change reaches a run already under way only as a new run. The odds limit is not yet a setting: the core takes one limit for laid odds, which cannot express other houses' limits.

**Results**
- One run: bankroll against roll, with the start, high, low and end, total money bet, and the expected loss for that money.
- Many runs: the same strategy over many seeds: the middle result, the spread, how often it went broke, money bet and expected loss. Sample curves only, not every run's.
- Comparing: two strategies on the same dice, plus their differences over many seeds. They must be at the same table settings, and the money each has at risk is shown.
- Saving on the device; sharing as a link or a picture.

**The statement.** Wherever results appear, and in any shared picture: "Play money. No strategy changes the house edge of any bet. One run is mostly luck." A strategy changes how much is at risk, on which bets, and how widely results swing.

**Table:** one portrait screen, like crapless: a number grid, the line and don't bars, Come, Field, a chip rail, dice and a roll button. Fitting all of it on a phone without scrolling is the main design risk, and it is judged on a real phone.

Buy, lay, the hardways and the one-roll bets are in a **More bets** sheet, opened from a spot beside Come that shows the chips on them and what they won or lost. On a short phone the felt is drawn at about half size, and more rows on it would make every other spot too small to tap.

## 7. Observability
No server, so no logs, and no analytics. An error is shown on screen with the run's data (seed, settings, strategy, roll number) so it can be copied into a bug report and replayed.

## 8. Testing and CI
There is no second implementation to check the craps rules against, so:
- **Unit:** every bet against every total, on and off the come-out, including travelling bets.
- **Exact math:** each bet's house edge, computed by enumerating dice through the engine, matches the published fractions.
- **Property:** random actions keep invariants 1 and 2; an offered amount is accepted.
- **Strategies:** for each shipped strategy, a hand-written dice list covering its turns (a Don't come travelling and falling, a fourth hit, an unfinished count), with the expected bets after each roll, read by a person.
- **Determinism:** the same inputs give the same run, natively and in WebAssembly.
- **End to end:** play a hand by hand, run a strategy, open its share link.
- **CI on every change** once there is a remote: format, lint, types, tests, build, secret scanning.

## 9. Slice plan
The core work happens in `rules-core`, under its own spec and ADRs; its spec currently rules out new games' rules, so that needs amending there first.

1. **Play craps, with five strategies.** Done when you can play on a phone by hand, and the Arnold, Three Point Molly, Iron Cross, The 111 and 5-Count can coach you or run on full auto for 200 rolls. Bets: pass, don't pass, come, don't come, odds taken and laid, place, field. In three changes:
   - 1a. Rules in the core: those bets, house edges, property tests.
   - 1b. Strategy data, `observe` and `decide`, seeded dice, the five strategies and their dice-list tests; a release.
   - 1c. The page: the felt, chips, dice, the four levels, the bankroll line, the statement.
2. **Teach:** strategy descriptions, what each bet costs, where houses differ, stop rules, speed, How to play. Built.
3. **Keep and share:** recorded dice, saves on the device, share link, result picture.
4. **Many runs and comparing** in a worker, with timings written down. Built: [performance.md](performance.md). It is opened from the Runs sheet.
5. **The rest of the table:** buy and lay, then hardways and propositions. Built.

**To research, not yet scheduled:** a felt that looks like a real craps table, so that what is learned here carries over to one.
- One end of the table, not both, with the usual positions and shapes.
- The middle section (hardways and propositions) beside it on wide screens, and a swipe away on a phone.
- To find out: what it would take, whether the tap spots stay big enough on a short phone, and whether the middle bets now in the More bets sheet can sit on it.

After v1: shared tables with a server that rolls and settles, as in crapless, with its own ADRs.

## 10. Acceptance criteria (v1 "done": slices 1 to 4)
1. The page works on a current iPhone and Android phone with no install or sign-up.
2. A hand of craps can be played by hand.
3. The five strategies run, and each bet can be explained.
4. A share link reproduces the same run, bet for bet.
5. Exact-math, property, strategy and determinism tests run in CI.
6. The statement is on every results screen and shared picture.
7. ADRs for every expensive decision.

## 11. Open questions
The first set was answered on 2026-12-28 and is settled in §4, §6, §9 and the ADRs. None are open. Commission and field defaults are table settings and can change.
