# 5. Strategies are data, with one decide function

Date: 2026-12-28
Status: Accepted

## Context
The app must play a strategy, explain it, replay it and compare it. Strategies differ a lot: some react to where a travelling bet went, some count hits, one only waits.

## Options considered
1. **Data that says what should be on the table:** one interpreter. Copes with hand bets and repeats, and can travel inside a share link.
2. **Data that lists actions to take:** breaks when the table differs from what the rule expects.
3. **One function per strategy:** simple to start; nothing can travel in a link, and every strategy is a release.
4. **User-written scripts:** flexible, but not safe to share or reproducible.

## Decision
Option 1, as described in `docs/strategies.md`: ordered `observe` rules that keep counters, `rules` that give wanted bets with a reason, and one `decide` used by step, auto-play and batch. A strategy sees only what a player sees, including each Come and Don't come bet's number or that it has none. A saved run holds the whole strategy, not its name.

## Why
"What should be on the table" is what these systems actually describe, and one path means the explanation is the thing that bets.

## Consequences
- The format is versioned. A change that alters what an old strategy does raises its version.
- A system the format cannot express needs a new word in the core.
- Where published sources are silent, the file records our choice and the page shows it.
