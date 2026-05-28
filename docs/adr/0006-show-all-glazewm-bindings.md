# ADR 0006: Show All Active GlazeWM Bindings

## Status

Accepted

## Context

The active GlazeWM configuration contains both frequent shortcuts and lower-frequency management shortcuts such as reload, redraw, pause, and exit. Hiding shortcuts in v1 would require subjective importance rules and could reduce the overlay's value as a complete reference.

## Decision

V1 will show all active GlazeWM bindings parsed from the active GlazeWM configuration.

The UI should use clear grouping and layout hierarchy to keep the full list readable.

## Consequences

- The GlazeWM section remains complete and trustworthy.
- The design must handle a moderately dense shortcut list.
- Future metadata may support hiding or pinning shortcuts, but that is not required for v1.
