# ADR 0018: Derive GlazeWM Labels with Rules

## Status

Accepted

## Context

GlazeWM keybindings define commands, not user-facing labels. Showing raw commands would make the keydeck harder to scan, while manually maintaining labels for every GlazeWM binding would duplicate the active config and drift.

## Decision

The runtime helper will derive GlazeWM action labels from known command rules.

Examples:

- `focus --direction left` -> `Focus left`
- `move --direction left` -> `Move window left`
- `resize --width +2%` -> `Increase width`
- `focus --workspace 1` -> `Focus workspace 1`

Unknown commands should receive a deterministic fallback label rather than disappearing. They should be placed in an appropriate fallback group, such as Other or System.

Multi-command bindings should display as one row per key chord with a combined action label. For example, `move --workspace 1` plus `focus --workspace 1` should be labeled as moving the window to workspace 1 and following it.

## Consequences

- The overlay remains readable without duplicating labels.
- The helper owns GlazeWM command classification and formatting.
- Unknown or future GlazeWM commands remain visible.
- Label rules need focused tests or sample validation.
- Repeated rows for the same key chord are avoided when commands are part of one binding.
- AI-assisted labeling or grouping can be explored in v2, but it is not part of v1.
