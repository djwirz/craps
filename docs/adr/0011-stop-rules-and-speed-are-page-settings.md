# 11. Stop rules and speed are page settings, outside the run

Date: 2026-12-28
Status: Accepted

## Context
The craps spec §6 says stop rules (a number of rolls, a bankroll above or below a line, a bet that cannot be made) are a person's settings, not part of the strategy. A run is replayed from its dice and actions (ADR 0006, 0010), and many runs are played by the core (`batch_json`, `rules-core` v0.4.0), which takes a number of rolls, ends a run that runs short, and has no bankroll line.

## Options considered
1. **Page settings that pause Full auto:** nothing new in the run or the core. Batches follow the roll count and running short, not the lines.
2. **Record the stop rules in the run:** a new run format for something replay does not need, since the run already holds how far it went.
3. **Bankroll lines in batches too, by cutting batch results in the page:** a second place that plays a run (against ADR 0004), and the core returns curves for only a few runs.
4. **Add the lines to `batch_json` first:** the same stop rules everywhere, but a core release before anything ships.

## Decision
Option 1. The roll stop, the two lines and the speed are kept on the device and are in no run, link or file. A stop pauses; Keep going carries on. A line counts chips in the bankroll and on the table, as the chart and batches do, and fires on the roll that crosses it. Many runs starts out at the roll stop and says it does not use the lines.

## Why
It changes when a person stops watching, not what happened. The run format stays as it is.

## Consequences
- With a line set, one run can stop where a batch of the same strategy plays on. The page says so.
- Lines in batches need a `rules-core` change (a request field and a way to say a run ended on a line), then a pin here and an ADR for what Many runs shows.
- The roll counts offered are the ones Many runs offers.
