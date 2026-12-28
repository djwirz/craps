# 12. A run holds the commission and hardways settings

Date: 2026-12-28
Status: Accepted

Supersedes one part of ADR 0010: the run's version.

## Context
`craps-core` 0.5.0 adds buy, lay, hardways and one-roll bets, and two table settings that every state now holds: when commission is paid, and whether hardways work on a come-out. A saved run stores its settings (ADR 0007), and a reader refuses a field it does not know (ADR 0009).

## Options considered
1. **A new run `format`, 3, with both settings required; still read format 2.**
2. **Keep format 2 and make both settings optional:** an older page would refuse a new run as damaged, not as newer, and every reader would have to guess what a missing setting meant.
3. **Refuse format 2, as format 1 was:** people have saved runs and links by now.

## Decision
Option 1. The `run1` wrapping and `rules_version` 1 are unchanged.

- Format 3 holds `commission` and `hardways_on_come_out`, and may hold the nine new kinds of bet.
- A format 2 run is read with format 2's own checks: the old kinds and neither setting. It is then given `commission: "on_bet"` and `hardways_on_come_out: true`. It can hold no bet that either one touches, so it replays as it did.
- Saving it again writes format 3.

## Why
An old save must keep opening, and an old page must be able to say why it cannot open a new one.

## Consequences
- A page from before this says a format 3 run was made by a newer version.
- The next new bet or setting is format 4, with format 2 and 3 still read.
