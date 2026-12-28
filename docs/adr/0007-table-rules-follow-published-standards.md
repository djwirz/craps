# 7. Table rules follow the common published ones

Date: 2026-12-28
Status: Accepted

## Context
Casinos differ on the field's 12, on when commission is charged and on whether hardways work on a come-out. The owner asked for the standard rules, explained openly where they are disputed.

## Options considered
1. **The common published rule, as a changeable table setting.**
2. **The most player-friendly rule:** flatters the results.
3. **Make the person choose before playing:** a wall of questions before the first roll.

## Decision
Option 1, with the defaults and their grounds in `docs/spec.md` §4. Where houses differ, the person can change it and the page says so beside the bet. The field defaults to the Las Vegas pays with a Pennsylvania choice; commission is paid on placing, with charging on a win as a choice.

Sources read on 2026-12-28: Wizard of Odds' craps page and Pennsylvania's craps regulations. They do not agree everywhere (Pennsylvania's payout section pays 2 to 1 on both field numbers), and neither sets how commission rounds: rounding down with a minimum of 1 is common practice as far as we found, not a rule.

## Why
It plays like a real table, and a disputed default is visible instead of hidden.

## Consequences
- Commission paid on placing is a second way for chips to leave a bankroll, which the core and its tests must cover.
- Changing a default changes results, so a saved run stores its settings.
