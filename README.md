# craps

A phone-first game of regular craps with play money. Play it yourself, or pick a named betting strategy and have it coach you, telling you what to bet and why, or let it bet and roll by itself. A sibling of [crapless](https://github.com/djwirz/crapless).

**No strategy changes the house edge of any bet.**

**Play it:** https://djwirz.github.io/craps/ · [Case study](docs/case-study.md)

You can play by hand, or have The Arnold, Three Point Molly, Iron Cross, The 111 or 5-Count coach you, place the bets, or run by itself. A run's results, saves and share links replay it from its dice. **How to play** explains each bet, its house edge and where casinos differ. **Settings** (the gear) set full auto's speed and stop rules, the field's pays, the barred number, when commission is paid and whether hardways work on a come-out. **More bets** on the felt holds buy, lay, the hardways and the one-roll bets. **Many runs and comparing** (under Runs) plays a strategy over up to 10,000 seeds, or two on the same dice, off the main thread ([timings](docs/performance.md)). The rules, strategies and dice come from [rules-core](https://github.com/djwirz/rules-core) as WebAssembly.

## Run it

In `web/`, with Node 22:

```bash
npm ci
```

```bash
npm run dev
```

To try it on a phone on the same Wi-Fi, use this instead and open the "Network" address it prints:

```bash
npm run dev -- --host
```

## Docs

Start with [docs/spec.md](docs/spec.md), [docs/strategies.md](docs/strategies.md) and [docs/adr/](docs/adr/). See also the [privacy note](docs/privacy.md) and the [law check](docs/law-check.md) (not legal advice).

MIT licence.
