# 6. A run records its dice

Date: 2026-12-28
Status: Proposed

## Context
Runs must replay exactly, be shared, and let two strategies meet the same dice.

## Options considered
1. **Record only a seed:** tiny, but a changed generator changes every old run.
2. **Record the faces thrown, with the seed for convenience.**
3. **Record results:** larger, and nothing checks them against the rules.

## Decision
Option 2. A run is JSON:

```
{ "format": 1, "rules_version": 1, "core": "x.y.z",
  "settings": {...}, "strategy": {...},
  "seed": "...", "dice": "3425...",
  "overrides": [ { "roll": 17, "actions": [...] } ] }
```

Both faces are kept, not just the total. Results are replayed, not stored. A share link carries this, compressed, after `#`, so it is not sent to the host. Seeds feed a named, documented generator in the core, with our own mapping to 1 to 6; the choice of generator is checked against current docs in slice 1b.

## Why
A couple of hundred rolls of dice is very small, and it survives generator changes.

## Consequences
- The point and come-out depend only on the dice, so two strategies on one dice list see the same table at every roll.
- Very long runs may not fit in a link. Offer a file then; the limit is found by testing on phones.
- A run made under other rules is labelled, not silently replayed.
- Batches record only seeds and summaries, so they are repeatable only under the same generator.
