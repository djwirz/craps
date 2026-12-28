# Performance

What was measured, how, and what was not. Times are rough, from one busy laptop, and not a
benchmark to quote.

## Many runs (spec §9, slice 4), 2026-12-28

**On what:** a MacBook Pro (MacBookPro15,4, Intel i5 at 1.4 GHz, 16 GB, macOS 15.7) that was doing
other work at the same time. Headless Chromium 161 (Playwright's), emulating a Pixel 7's screen,
against the built page served from the same machine. `craps-core` 0.4.0, the default table.
Timed from the tap on "Run them" until the results were drawn, so the worker starting and loading
the WebAssembly is in it, and no download time.

| What | Runs | Rolls a run | Time |
|---|---|---|---|
| one strategy | 100 | 200 | about 0.2 s |
| one strategy (each of the five) | 1,000 | 200 | about 1 to 2 s |
| two strategies | 1,000 each | 200 | about 2.5 s |
| one strategy | 10,000 | 200 | about 15 s |
| two strategies | 10,000 each | 200 | about 30 s |
| one strategy (Three Point Molly) | 1,000 | 1,000 | about 7 s |
| one strategy (Three Point Molly) | 10,000 | 1,000 | about 75 s |

- The page stayed free while the worker played: the browser reported no task over 50 ms on the
  main thread, and the progress bar moved about once for each 100 runs.
- **Opening one run** plays it again on the main thread. 200 rolls took under 0.2 s and 1,000 rolls
  about 0.3 to 0.4 s. With the main thread slowed four times by the browser, to stand in for
  something weaker, that was about 0.8 s and 2 to 2.5 s.
- The browser's CPU slowing did not reach the worker (batch times hardly changed), so there is no
  stand-in figure here for a slower phone's batch.

**Not measured:** any real phone, Safari or Firefox, and the download of the `.wasm` (now about
580 KB raw) over a phone network. A phone is likely to take longer than these.
