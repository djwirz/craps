# 8. The page is React, built with Vite

Date: 2026-12-28
Status: Accepted

## Context
The spec asks for a static TypeScript page with parts-bin controls and local SVG for the felt. It names no framework or build tool.

## Options considered
1. **React and Vite, as in crapless:** one way of working across the two apps.
2. **Plain TypeScript and Vite:** fewer dependencies, but redrawing the felt as bets change would be written by hand.

## Decision
Option 1.

## Why
The two apps are meant to end up working the same way (ADR 0002).

## Consequences
- React is most of the script a phone downloads today.
- The felt draws one plain `TableView` value, so what it shows can be tested without a browser.
