# craps: instructions for Claude

A phone-first game of regular craps with strategy coaching and auto play: play money, no server yet, no accounts. A sibling of crapless, meant to end up working the same way. Refer to the person who owns it as "the owner", with they/them.

## Status
The page is a preview on GitHub Pages, drawn with sample data: the felt, How to play, the strategy picker and a results sheet. Nothing plays yet. The five strategies and their dice-list cases are in `strategies/`. The craps rules (slice 1a) are in `rules-core`. The ADRs are accepted.

**Next:** the rest of slice 1 (spec §9): strategies and dice in `rules-core` (1b), then connecting the page to it (1c).

**Checks:** in `web/`: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run e2e` (the page fits a phone without scrolling; first `npx playwright install chromium`). CI also runs gitleaks.

## How we work
- **Fun first.** It also goes in the portfolio, so tests, CI, ADRs and an honest case study matter. Don't add a tool or feature only to show a skill.
- Where casinos differ, default to the common published rule, offer the other as a setting, say so in the page, and record it (ADR 0007). Where a strategy's source is silent, label our choice.
- Public repo, MIT licence, GitHub Pages.
- Spec first, then one thin slice per change (spec §9). Start each slice in plan mode.
- Pull requests only; never push to `main`.
- Every decision that would be expensive to reverse gets an ADR in `docs/adr/` (format: ADR 0001). Don't decide quietly in code.
- An ADR is written `Accepted` in the pull request that adds it, and merging accepts it. Never rewrite an accepted ADR's decision; add one that supersedes it.
- When the spec and the code disagree, stop and ask. If the decision changes, update the spec in the same change.
- Rules live in the Rust core (`rules-core`), not here (ADR 0004). A rule this app needs is a change there first.
- The look and feel is judged by the owner on a real phone, not from a screenshot alone.
- Check current library and tool docs before writing code. Don't rely on memory.

## Constraints
- **Play money only (ADR 0003).** Never sell chips or anything else, never award prizes or anything redeemable, no ads, no links to real-money gambling, no sweepstakes mechanics.
- Nothing may read as advice for real-money play. Never imply a strategy, a betting system or dice setting beats the house.
- No personal details about anyone, in files, commits or saved data.
- Free tiers first. Nothing paid without the owner's go-ahead.
- Secrets never in the repo, logs or pull request text.
- Never employer code, data or names beyond what's public.
- Numbers in docs: honest estimates in words, never false precision.

## Invariants (spec §5): never break these
1. **Chips add up:** every chip is in the bankroll or on the table; the total changes only by what the house pays or collects, on a roll or as commission.
2. **Settled once:** each roll settles each bet at most once.
3. **Right pay:** every bet pays what the rules table and the table settings say.
4. **Same dice, same result:** the same dice, settings, strategy and hand actions give the same run.
5. **Dice don't listen:** the dice never depend on the bets, the strategy or the bankroll.
