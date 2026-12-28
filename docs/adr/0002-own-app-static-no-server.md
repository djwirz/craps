# 2. Its own app, solo and static first

Date: 2026-12-28
Status: Accepted

## Context
The owner decided on 2026-12-28 that regular craps is its own app in its own repo, named `craps`, starting with no server. It is a playable game with strategy coaching and auto play. It and crapless are meant to end up working the same way. Crapless has a server that decides dice, bets and bankrolls, because players share a table.

## Options considered
1. **A second game inside crapless:** reuses its server and tooling. The owner ruled it out.
2. **A new app with a server from the start:** needed only for shared tables.
3. **A new static app first, shared tables later:** rules and dice run in the page.

## Decision
Option 3. The page rolls its own dice and keeps runs on the device or in a link. Shared tables come after v1, with a server that decides, as in crapless, and their own ADRs.

## Why
One person playing shares nothing, can cheat nobody, and has nothing to win. A server now would add cost and work for no gain, and seeded dice in the page make runs repeatable.

## Consequences
- Until shared tables, "the server decides" does not apply. Solo bankrolls never reach a shared table.
- Saved and shared runs can be edited by anyone and prove nothing. No leaderboard can be built on them.
- The core's rules must allow more than one seat from the start, so shared tables do not need them rewritten.
- Some code that crapless already has will be written again.
