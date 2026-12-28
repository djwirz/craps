# 4. Rules and strategy decisions live in the Rust core

Date: 2026-12-28
Status: Accepted

## Context
The owner decided that rules belong in the Rust core (`rules-core`), loaded in the browser as WebAssembly. That core holds crapless rules today, ships a WebAssembly package from its releases, and its spec says no new games' rules. Where the strategy logic goes is open.

## Options considered
For strategy logic:
1. **Pure functions in the core:** one implementation for the page, batches, tests and any later shared table. Each new word in the strategy format needs a core release.
2. **TypeScript in the page:** quicker to change, but a second place that knows rules (limits, steps, what is allowed).

For the craps rules:
1. **A separate craps crate, sharing small common parts:** crapless stays untouched; some settlement code is written twice.
2. **A variant setting inside the crapless crate:** less duplication, more risk to a live game.

## Decision
Rules, `observe`, `decide` and the seeded dice are pure functions in the core, text in and text out. The page holds no rules. This app recommends a separate craps crate; the core's own ADR decides that.

## Why
The page, a batch of thousands of runs and the tests must give the same answers.

## Consequences
- `rules-core` must first amend its scope (its own spec and ADR).
- The app depends on a released package, pinned by version and hash.
- Rules changes take two steps: a core release, then a pin here.
- There is no older craps engine to compare against. Correctness rests on exact house-edge checks, property tests and hand-read dice lists.
- Batch speed is unmeasured. Measure before promising anything.
