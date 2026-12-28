# 1. Record architecture decisions

Date: 2026-12-28
Status: Accepted

## Context
The app will be built with Claude Code and may sit untouched between sessions. Decisions made in chat get lost.

## Options considered
1. **ADRs in the repo.**
2. **Decisions in change descriptions only:** scattered and hard to find.
3. **One design doc kept up to date:** loses why things changed.

## Decision
Every decision that would be expensive to reverse gets a short ADR in `docs/adr/`, numbered in order, with Context, Options considered, Decision, Why and Consequences. It is Proposed until the owner accepts it. Once the repo takes pull requests, it is written as Accepted in the one that adds it, and merging accepts it. An accepted ADR isn't rewritten; a new one supersedes it.

## Why
It is the practice in the owner's crapless repo.

## Consequences
Reasons outlive the chat that produced them, for a small writing cost.
