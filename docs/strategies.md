# Strategies

Status: Draft · Date: 2026-12-28

**No strategy changes the house edge of any bet.** These are descriptions of how people bet, not ways to win.

## The format (ADR 0005)
A strategy says what it **wants on the table**, not what to click. The engine compares that with what is there and returns the actions.

```
strategy = {
  id, name, sources, choices,          // choices: what we decided where sources are silent
  counters: { name: start value },
  observe: [ { on: <roll condition>, set: <counter change> } ],
  rules:   [ { when: <conditions>, want: [ {spot, amount} ], why: "..." } ]
}
observe(strategy, memory, events)    -> memory
decide(strategy, situation, memory)  -> { actions: [{action, why}], stop? }
```

- **Situation:** only what a player can see: point, bankroll, own bets, table settings. Each Come and Don't come bet carries its **number, or none while it is still travelling**. That is how a strategy knows a Don't come has reached a number.
- **Conditions:** come-out or point; bets by kind, with or without a number, and how many; how many numbers are covered; a counter; what the last roll did (won, lost, seven-out).
- **Spots:** `pass`, `dont_pass`, `come` and `dont_come` (the waiting bet), `odds` on a numbered bet ("each" is allowed), `place` on a number, `field`.
- **Amounts:** `units` (times the table minimum), `chips` (fixed, times the strategy's scale) or `full` (odds at the limit). Rounding is in spec §4.
- A spot no matching rule mentions is left alone. Wanting 0 takes a bet down.
- No loops and no scripting. A system the format cannot say gets a new word in the core.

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

Come odds are off on a come-out (table setting).

### Iron Cross
Sources: [Casino.org](https://www.casino.org/blog/iron-cross-craps/) for this version; the [strategy list](https://marconius.com/craps/allStrats.html) has another, which adds a Pass bet with odds and takes the Field down after four hits. We use the plain one, which is the more common description; the page says both exist.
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

The first hit wins 35, and with 1 more it presses 6 and 8, for 111 of your own money in all. Ours, where the source is silent: 4 and 10 are not hits; making the point does not reset the count, a seven-out does; after the fifth, hold and collect. The source says to use any collect-and-press system after the fourth hit and suggests the spread to 4 and 10; we take the suggestion and no presses.

### 5-Count
Sources: [DiceSetter](https://dicesetter.com/strategy-8-the-5-count/), [Wizard of Odds Q&A 228](https://wizardofodds.com/ask-the-wizard/228/). It decides **when** to bet, not what.
1. Count 0: bet nothing. The shooter's first 4, 5, 6, 8, 9 or 10 makes it 1.
2. Any roll makes 2, then 3, then 4.
3. From 4, only a 4, 5, 6, 8, 9 or 10 makes 5. Other totals leave it at 4.
4. At 5, keep 1 unit Come waiting until three numbers are covered, with full odds on each, until the seven-out, which sets the count back to 0.

Ours, where the sources are silent: making the point does not reset it. **The method does not say what to bet.** Come bets with odds and Place bets are both common; we use Come with odds, the cheaper of the two, and stop at three numbers as Three Point Molly does. The page says this is our choice.

It bets less often, so it loses less in chips on average. The edge on what is bet is the same.

## Do they work at this table?
A throwaway simulation of the rules in the spec (not the core, which does not exist yet) ran each strategy over a few thousand sessions of 200 rolls at a minimum of 5 from 1000 chips. Every bet the five ask for is allowed and pays in whole chips.

- The 111 risks far more than the others: about a quarter of its sessions could not cover a bet before 200 rolls. The page should say so before it runs.
- The other four almost never ran short.
- 5-Count has chips on the table on well under half the rolls, so coach mode has to show the count, or it looks stuck.

Slice 1b repeats this against the core.

## Not checked
- The Arnold and The 111 rest on one source each.
- The Three Point Molly and Casino.org Iron Cross pages were read on 2026-12-28 and not re-read while drafting this.
