# Strategies

Status: Draft · Date: 2026-12-28

**No strategy changes the house edge of any bet.** These are descriptions of how people bet, not ways to win.

## The format (ADR 0005)
A strategy says what it **wants on the table**, not what to click. The engine compares that with what is there and returns the actions. The five are in [`strategies/`](../strategies/), one JSON file each.

```
strategy = {
  format: 1, id, version, name,
  sources: [ {name, url} ],
  choices: [ "..." ],                  // what we decided where sources are silent
  base_minimum,                        // only with `chips` amounts
  counters: { name: start value },
  observe: [ { on: <roll condition>, set: { counter: {to: n} or {add: n} } } ],
  rules:   [ { when: <conditions>, want: [ {spot, amount} ], why: "..." } ]
}
observe(strategy, memory, roll)      -> memory
decide(strategy, situation, memory)  -> { actions: [{action, why, capped?}], short? }
```

**Order.** `decide`, then the throw, then the rules settle it, then `observe`.

**Situation:** only what a player can see: point, bankroll, own bets, table settings. Each Come and Don't come bet carries its **number, or none while it is still travelling**. That is how a strategy knows a Don't come has reached a number.

**Conditions** (`when`). Every key must hold; `{}` always does. A count or counter is tested with `{is}`, or `{at_least}` and `{at_most}`.

| Key | Means |
|---|---|
| `point` | `"on"` or `"off"` (come-out) |
| `covered` | how many different numbers have a Pass or Come bet of yours |
| `dont_come` | `"none"` anywhere, one `"waiting"`, or one `"numbered"` |
| `counter` | `{ name: test }` |

**Roll conditions** (`on`) describe the throw just settled: `total` (a list), `point` (as it was when the dice were thrown), `seven_out` and `counter`. Observe rules are tried in order. Each one tests the counters as they were before the roll, and only the first match changes a given counter, so one roll moves a count one step.

**Spots:** `pass` and `dont_pass` (the line bet), `come` and `dont_come` (the waiting bet), `odds` with `on` (`each` is every Pass and Come bet that has a number), `place` with `number`, `field`.

**Amounts:** `{units: n}` (n times the table minimum), `{chips: n}` (times the strategy's scale, which is the table minimum divided by `base_minimum`, rounded up) or `"full"` (odds at the limit). An amount is the total wanted on that spot. Rounding is in spec §4.

**Combining rules.** For each spot, the first matching rule that names it decides. A spot no matching rule names is left alone. Wanting 0 takes a bet down. Take-downs and reductions are made before new money goes on, then additions in the order written.

**Not enough bankroll.** `decide` returns all of a roll's changes or none. If they do not fit, `short` gives the first bet that does not, the new money needed and the bankroll. What happens next is in spec §5.

**Over the table maximum.** The amount is cut to the largest allowed one (spec §4), and the action's `capped` carries what was asked, so the reason shown says so. The 111 meets this from a minimum of 55 at a maximum of 500.

No loops and no scripting. A system the format cannot say gets a new word in the core, as does a condition or spot the five do not use.

Sketch of the Arnold's third rule:

```json
{ "when": { "point": "on", "dont_come": "numbered" },
  "want": [ { "spot": "come", "amount": { "units": 1 } } ],
  "why": "The don't come is on a number, so add a come bet every roll." }
```

Because the waiting come bet leaves its spot when it travels, wanting "one unit waiting" places a new one on each roll.

## The five
Below, "unit" is the table minimum. Where a source is silent, the choice is ours and the page says so.

### The Arnold
Source: [Oh Craps! strategy list](https://marconius.com/craps/allStrats.html).
1. Come-out: 1 unit Pass.
2. Point on and no Don't come anywhere: 4 units Don't come.
3. Point on and the Don't come **has a number**: keep 1 unit Come waiting, every roll.
4. When the Don't come's number rolls, it is lost: stop adding Come bets (those on numbers stay), put up a new 4-unit Don't come, and wait for it to travel.

No odds. Ours, where the source is silent: a Don't come that loses to 11 or wins on 2 or 3 is replaced at once; one still on a number after the point is made stays and no second one is added; after a seven-out it starts again.

### Three Point Molly
Source: [Wizard of Odds](https://wizardofodds.com/gambling/three-point-molly/).
1. Fewer than three numbers covered (the point and Come bets): 1 unit Pass on a come-out, otherwise 1 unit Come waiting.
2. Full odds on every bet that has a number.
3. Three covered: no new flat bet.

Come odds are off on a come-out (table setting). Ours, where the source is silent: "covered" counts different numbers, and a Come bet gets its odds as soon as it has a number, on a come-out too, where they are off.

### Iron Cross
Sources: [Gaming and Destinations](https://gaminganddestinations.com/craps-tip-the-iron-cross/) for this version, a casino-travel magazine's article arguing against it; the [strategy list](https://marconius.com/craps/allStrats.html) has another, which adds a Pass bet with odds and takes the Field down after four hits. We use the plain one (Field with Place 5, 6 and 8, no Pass bet); the page says both exist. Ours, where the first source is silent: bets go up only while there is a point, and the Field stays up however often it hits.
1. Point on: 1 unit Field, 2 units Place 5, 2 units Place 6 and 8 (rounded up to 6s).
2. After each roll the Field is placed again while the point is on.
3. Come-out: nothing new; Place bets are off.

Only a 7 loses on that roll, yet every part has a negative edge. "Wins often" is not "wins".

### The 111
Source: [strategy list](https://marconius.com/craps/allStrats.html). Chip amounts are for a table minimum of 5 and scale by whole multiples (scale 2 at a minimum of 10).

A **hit** is a 5, 6, 8 or 9 rolled while there is a point.

| Hits so far this shooter | Place 4 and 10 | Place 5 and 9 | Place 6 and 8 |
|---|---|---|---|
| 0 | nothing | 25 each | 30 each |
| 1 | nothing | 25 each | 48 each |
| 2 | nothing | 40 each | 48 each |
| 3 or 4 | nothing | 25 each | 30 each |
| 5 or more | 15 each | 25 each | 30 each |

The first hit wins 35, and with 1 more it presses 6 and 8, for 111 of your own money in all. Ours, where the source is silent: 4 and 10 are not hits; making the point does not reset the count, a seven-out does; after the fifth, hold and collect. The source says to use any collect-and-press system after the fourth hit and suggests the spread to 4 and 10; we take the suggestion and no presses. Also ours: bets are changed only while there is a point, so a press that falls due as the point is made waits for the next one; and a minimum that is not a multiple of 5 scales up to the next whole multiple.

### 5-Count
Sources: [DiceSetter](https://dicesetter.com/strategy-8-the-5-count/), [Wizard of Odds Q&A 228](https://wizardofodds.com/ask-the-wizard/228/). It decides **when** to bet, not what.
1. Count 0: bet nothing. The shooter's first 4, 5, 6, 8, 9 or 10 makes it 1.
2. Any roll makes 2, then 3, then 4.
3. From 4, only a 4, 5, 6, 8, 9 or 10 makes 5. Other totals leave it at 4.
4. At 5, keep 1 unit Come waiting until three numbers are covered, with full odds on each, until the seven-out, which sets the count back to 0.

Ours, where the sources are silent: making the point does not reset it, and Come odds go on as soon as a bet has a number, on a come-out too, where they are off. **The method does not say what to bet.** Come bets with odds and Place bets are both common; we use Come with odds, the cheaper of the two, and stop at three numbers as Three Point Molly does. The page says this is our choice.

It bets less often, so it loses less in chips on average. The edge on what is bet is the same.

## Test cases
[`strategies/tests/`](../strategies/tests/) has one hand-worked case per strategy, at a minimum of 5, a bankroll of 1000 and the default settings. Slice 1b reads them.

Each entry in `rolls` gives the bets on the table when the dice are thrown, the bankroll then, both faces, what each bet did, what is left on the table, and the bankroll, point and counters after. `next` is what `decide` puts up after the last roll. Bets are keyed `pass`, `come` and `dont_come` while they have no number, then `pass_6`, `come_8` and so on, with `come_odds_8`, `place_6` and `field`. A result is `win` (what the house pays, not counting the stake), `lose`, `move`, `push`, or `returned` for odds that were off. Which winning bets stay on the table is in spec §4.

`capped` lists amounts cut to the table maximum, with what was asked. `short` is what `decide` returned instead of bets, and `added` is the refill taken before trying again. Two extra cases for The 111 cover these: [running short](../strategies/tests/the-111-short.json) and [the maximum](../strategies/tests/the-111-capped.json).

## Do they work at this table?
The core (`rules-core` v0.3.0) ran each strategy over a few thousand sessions of 200 rolls at a minimum of 5 from 1000 chips, with no refills. No strategy asked for a bet the rules refuse.

- The 111 risks far more than the others: about a quarter of its sessions could not cover a bet before 200 rolls. The page says so before it runs.
- Three Point Molly ran short in about one session in two hundred; the other three in none.
- 5-Count has chips on the table on well under half the rolls (from a throwaway simulation made before the core), so the page shows the count, or it would look stuck.

This says how much each puts at risk, not how well it does.

## Not checked
- The Arnold and The 111 rest on one source each.
- The Iron Cross article was read on 2026-12-28, when it replaced a casino-affiliate page. Amounts and timing are not from it.
- The Wizard of Odds pages (Three Point Molly, 5-Count) are on a site that carries casino affiliate offers. They are not linked from the page; whether to keep citing them is open (ADR 0013).
