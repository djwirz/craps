# craps

A phone-first game of regular craps with play money. Play it yourself, or pick a named betting strategy and have it coach you, telling you what to bet and why, or let it bet and roll by itself. A sibling of [crapless](https://github.com/djwirz/crapless).

**No strategy changes the house edge of any bet.**

So far the page is a preview: the table drawn with sample data, How to play, the five strategies to read about, and saving and sharing a sample run. Nothing plays yet.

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

Start with [docs/spec.md](docs/spec.md), [docs/strategies.md](docs/strategies.md) and [docs/adr/](docs/adr/).

MIT licence.
