# Case study: craps

A phone-first game of regular craps with play money, which can coach you through a betting strategy or play it for you. [Live](https://djwirz.github.io/craps/) · [spec](spec.md) · [decisions](adr/)

**No strategy changes the house edge of any bet.**

## The problem
Named betting strategies are easy to find as lists of instructions and hard to watch. This page lets you play craps by hand, or pick one of five strategies and have it say what to bet and why, place the bets, or run on its own while the bankroll line moves. It also shows what a strategy cannot do. It is a for-fun project with nothing sold and nothing to win, and it is a sibling of [crapless](https://github.com/djwirz/crapless).

## The decisions that mattered
- **No server, to start** ([ADR 0002](adr/0002-own-app-static-no-server.md)). One person playing shares nothing and has nothing to win, so the page rolls its own dice. The price: a saved or shared run can be written by anyone and proves nothing.
- **Rules and strategy decisions in one Rust core** ([ADR 0004](adr/0004-rules-and-decide-in-the-rust-core.md)). [rules-core](https://github.com/djwirz/rules-core) is loaded as WebAssembly, pinned to a release. The table, full auto, a batch of thousands of runs and the tests ask the same code. A rule change takes a release there, then a pin here.
- **Strategies are data** ([ADR 0005](adr/0005-strategies-are-data.md)). A [strategy file](strategies.md) says what should be on the table and why. One function turns that into bets, so the explanation shown is attached to the thing that bets. Where a strategy's source is silent, the choice is ours and labelled.
- **A run records its dice** ([ADR 0006](adr/0006-record-the-dice.md), [0010](adr/0010-runs-record-when-the-strategy-bet.md)): the faces thrown, the hand actions, and the rolls on which the strategy bet. Results are replayed, not stored. A run made under another rules version is not shown as the same run.
- **One strict reader for links and files** ([ADR 0009](adr/0009-run-links-and-files.md)), because anyone can write one. It refuses what it does not know and loads nothing of a refused run. A new field means a new format number, and older saves still open ([ADR 0012](adr/0012-run-format-3-table-settings.md)).
- **Where casinos differ, a setting** ([ADR 0007](adr/0007-table-rules-follow-published-standards.md)): the common published rule by default, the other offered, and the page says so.
- **Play money only** ([ADR 0003](adr/0003-play-money-only.md)).

## How it is tested
There is no older craps engine to compare against, so the checks come from other directions.

In [rules-core](https://github.com/djwirz/rules-core)'s CI:
- **Properties.** Random tables, bets and dice check that chips add up, a roll settles each bet once, winners are paid by the table, offered amounts are accepted, and bets never move the point.
- **Native and WebAssembly** play the same dice lists, and a seed gives the same dice in both.

In this repo's CI, on every pull request and again before a deploy:
- **Right pay and edges.** Each bet's house edge, as the released core gives it, is held against the published fractions.
- **Strategies.** Hand-worked dice lists give the bets, payouts and bankroll after every roll.
- **Same dice, same run.** Each of the five plays a couple of hundred rolls, is written to a token, read back and replayed to the same table. A run played in a batch is played again by the page and must agree.
- **In a browser.** A hand by hand, each strategy on full auto and its share link, and damaged links. A check at a few phone sizes requires the table to fit without scrolling.
- Lint, types, build and secret scanning.

## Where v1 stands
Against [spec §10](spec.md#10-acceptance-criteria-v1-done-slices-14), checked on 2026-12-28:

| Criterion | Standing |
|---|---|
| 1. Works on a current iPhone and Android phone, no install or sign-up | **Not confirmed: it needs real phones.** There is nothing to install or sign in to. The browser tests passed against the live page in desktop Chromium emulating a phone. |
| 2. A hand can be played by hand | Met, by a browser test. |
| 3. The five strategies run, and each bet can be explained | Met. Each of the five runs full auto in a browser test, and every rule in their files carries its reason, shown under **Why** and in the strategy list. |
| 4. A share link reproduces the same run, bet for bet | Met. Tests replay all five to the same table and bankroll history; browser tests open the link and compare the results. A run too long for a link goes as a file. |
| 5. Exact-math, property, strategy and determinism tests run in CI | Met, across two repos: the property tests are in rules-core's CI, not this one's. |
| 6. The statement is on every results screen and shared picture | Met: under the table, in the Results, Runs and Many runs sheets, and in the picture. |
| 7. ADRs for every expensive decision | Met, as far as a reading of the spec and code finds. Hosting on GitHub Pages is stated in the spec and has no ADR of its own. |

## How it was built
AI-assisted with Claude Code: spec and first ADRs before code, then thin slices as pull requests, some built by separate sessions side by side, with hand-over notes between them. ADRs are accepted by merging.

## What went wrong
Gathered from the pull requests, the history and the hand-over notes.

**Wrong on the live page.**
- The expected loss of a Come or Don't come bet on a number was wrong: nothing for some, about double for others, and negative for some. The page worked out house edges itself because the core did not yet return them, which made it a second place that knew rules, against ADR 0004. Chips and payouts were unaffected. It was fixed, and later the page's own calculation was removed in favour of the core's.

**Between pieces built in parallel.**
- The first version of the rules in the core returned a winning Pass stake to the bankroll. The strategy work, done alongside it, raised the question, the owner settled it the other way (the bet stays on the line), and the core changed before the page used it.
- Two pull requests each passed alone, and the deploy failed once both were merged: a browser test took "the last sheet" on the page, which had become a different sheet.

**Tests that passed, or failed, for the wrong reason.**
- The unit test meant to check that chips add up over a couple of hundred rolls only checked that the total was not negative. It was found while checking v1 for this document, and now compares every roll with what was paid and lost.
- A browser test read the bankroll before a sheet had finished closing, and failed in CI.
- A long batch test can pass its time limit on a heavily loaded machine and passes alone.

**Room on a phone.**
- A row of buttons above the table took height from the felt. A fourth button did not fit at the narrowest width, so Many runs opens from inside Runs.
- The bets added last did not fit on the felt at a tappable size and went into a sheet.

## What is not done
- **No real phone check is recorded here,** and nothing has been run in Safari or Firefox. The look and feel is the owner's to judge on a phone.
- No record of a try with a screen reader.
- [Timings](performance.md) for many runs come from one laptop, before the last core release.
- The limit on a link's length has not been tried on phones or in messaging apps.
- The odds limit is not a setting, and Many runs ignores the bankroll stop lines. Both need a change in the core first.
- Strategies cannot name buy, lay, the hardways or the one-roll bets, and there is no editor for strategies.
- The Arnold and The 111 each rest on a single source.
- Before sharing widely, ADR 0003 asks for a privacy note, a decision on an age notice and a fresh look at the law. The [note](privacy.md) and the [law check](law-check.md) are written, and the owner decided on no age notice.
- A felt shaped like one end of a real table is research only, and shared tables come after v1.
