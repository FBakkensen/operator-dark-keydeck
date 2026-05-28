# ADR 0019: Open Keydeck on the Active Monitor

## Status

Accepted

## Context

The keydeck is a popup reference overlay, not a persistent bar. Showing a large overlay on every monitor would be visually heavy and could distract from unrelated workspaces. Opening only on the primary monitor would be inconvenient when the user is focused elsewhere.

## Decision

The keydeck popup should open on the active or focused monitor only.

If Zebar's preset monitor selection cannot directly express active/focused monitor behavior, implementation should use the closest practical behavior and document the limitation.

## Consequences

- The overlay appears where the user's current attention is likely located.
- Multi-monitor behavior must be verified in the actual Zebar runtime.
- All-monitor display is out of scope for v1.
