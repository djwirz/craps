# 9. A shared run is one checked token, for links and files

Date: 2026-12-28
Status: Accepted

## Context
ADR 0006 says what a run holds and that a link carries it, compressed, after `#`. Once links and files exist, their wrapping is expensive to change. Anyone can write one, so the page reads them as untrusted input.

## Options considered
1. **The JSON itself as the file, and compressed in the link:** two formats and two ways to read them.
2. **One token for both:** one reader, one set of checks. The file is not readable by eye.
3. **A signed token:** there is no server to hold a key, so a signature would prove nothing.

## Decision
Option 2: `run1.<crc32>.<base64url of raw deflate of the JSON>`, with the browser's own compression. A link is the page's address, `#`, then the token. A file is the token.

- `run1` is the version of this wrapping; `format` inside is the version of the run.
- The checksum finds damage and casual edits. It is not proof of anything, and the page says so.
- The page refuses, with a reason and keeping nothing of it: a token over 256 KB, more than 512 KB once unpacked, more than 10,000 rolls, a field or value it does not know, or a newer version.
- A link is offered up to about 16,000 characters; past that, a file. This number has not been tried on phones or in messaging apps.
- `strategy` may be `null`: a run played by hand.
- Saves on the device keep the token, so they pass the same checks when read.

## Why
One reader is the least to get wrong, and strict reading is what makes a link from a stranger safe to open.

## Consequences
- A new field in the run or a new word in a strategy needs a new `format`; older pages then say the run is from a newer version.
- The check is of shape only. Whether the bets were allowed is for the core's replay.
