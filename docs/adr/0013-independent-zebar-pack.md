# ADR 0013: Package Keydeck as Its Own Zebar Pack

## Status

Accepted

## Context

The user already has an `operator-dark-bar` Zebar pack. The keydeck overlay should visually align with it, but the overlay has a distinct purpose, lifecycle, and install/revert boundary.

## Decision

`operator-dark-keydeck` will be its own Zebar widget pack.

The existing bar may invoke or link to it as a secondary access path, but the keydeck source and live install should remain separate from `operator-dark-bar`.

## Consequences

- Keydeck can be developed, installed, and reverted independently.
- The current bar remains low-risk.
- Shared styling may need copying or a future shared theme convention.
- The PRD should define integration points without making the bar a required implementation surface.
