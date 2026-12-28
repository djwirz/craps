# 13. A privacy note and a written law check before wide sharing

Date: 2026-12-28
Status: Accepted

## Context
ADR 0003 asks, before the game is shared widely, for a privacy note, a decision on an age notice and a fresh look at the law. It also says strategy sources must not point at pages that exist to send people to real-money gambling.

## Options considered
1. **A note in the repo only:** people playing would not see it.
2. **A note in the page and in the repo,** with a test for the claims that can be tested.
3. **A separate privacy page:** a second page to build and keep, for a few lines.

## Decision
- The privacy note is [docs/privacy.md](../privacy.md), with a short form at the end of How to play. A change to what the page stores, sends or loads changes both in the same pull request.
- The law check is [docs/law-check.md](../law-check.md), dated, marked as not legal advice, and repeated before any charge, any app-store release or promotion in the places it names.
- **No age notice.** The owner's choice, from the options in the law check: nothing in the page says who it is for, and nothing asks.
- Iron Cross cites an article with no affiliate or online-gambling links in place of a casino-affiliate page. What the strategy does is unchanged.

## Why
The note is only worth having if the person playing can read it and it stays true.

## Consequences
- Two places to keep in step.
- The strictest ratings put simulated gambling at 18+, and the page does not say so. A change of mind needs a new ADR.
- Wizard of Odds, cited for two strategies and in the spec and ADR 0007, also carries casino affiliate offers. The page shows its name and no link. Whether to replace those citations is the owner's to decide.
