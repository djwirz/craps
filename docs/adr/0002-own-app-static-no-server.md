# 2. Its own app, static, with no server

Date: 2026-12-28
Status: Proposed

## Context
The owner decided on 2026-12-28 that regular craps is its own app in its own repo, starting as a static strategy lab with no server. Crapless has a server that decides dice, bets and bankrolls, because players share a table.

## Options considered
1. **A second game inside crapless:** reuses its server and tooling. The owner ruled it out.
2. **A new app with a server from the start:** needed only for shared tables.
3. **A new static app:** rules and dice run in the page.

## Decision
Option 3. The page rolls its own dice and keeps runs on the device or in a link.

## Why
One person testing a strategy shares nothing, can cheat nobody, and has nothing to win. A server would add cost and work for no gain, and seeded dice in the page make runs repeatable.

## Consequences
- Crapless's "the server decides" does not apply here. Its bankrolls and these never meet.
- Saved and shared runs can be edited by anyone and prove nothing. No leaderboard can be built on them.
- A shared craps table later needs a server and a new ADR.
- Some code that crapless already has will be written again.
