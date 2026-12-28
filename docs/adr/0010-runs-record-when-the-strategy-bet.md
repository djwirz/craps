# 10. A run records when the strategy bet

Date: 2026-12-28
Status: Accepted

Supersedes one part of ADR 0006 and ADR 0009: what a run's per-roll list holds, and the run's version.

## Context
ADR 0006 records a strategy and the actions done by hand. It does not say on which rolls the strategy was the one betting. The level can change at any time, and a person can take over (spec §6), so a replay could not tell.

## Options considered
1. **A third kind of action, `{"action": "strategy"}`, in the per-roll list:** "the strategy's changes were applied here". Replay asks the core again.
2. **Record every bet the strategy made as a hand action:** no format change, but a replay loses what the strategy asked for and why, and the record is longer.
3. **A separate list of roll numbers:** loses the order between the strategy's changes and the hand's on the same roll.

## Decision
Option 1, as run `format` 2. The `run1` wrapping is unchanged.

- The list before a roll may hold `set_bet`, `refill` and `strategy`, applied in order, up to 200.
- A run holding `strategy` must hold a strategy.
- Format 1 runs are refused with a reason. No game made one: the only writer was the preview's sample.

## Why
One code path plays and replays, so the same dice, settings, strategy and actions give the same run (spec §5), and a bet cut to the table maximum is marked in a replay too.

## Consequences
- A replay depends on the core deciding as it did when the run was made. A change in `decide` must raise `rules_version`, so that an old run is labelled and not silently replayed differently.
