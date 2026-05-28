# ADR 0007: Group Shortcuts by Action Intent

## Status

Accepted

## Context

The keydeck is used when the user is trying to answer questions like "how do I move focus?", "how do I resize?", or "how do I switch workspaces?". Grouping by modifier pattern or raw config order is less helpful for those user intents.

## Decision

Shortcuts will be grouped semantically by action intent.

Expected groups include Focus, Move, Resize, Window State, Workspaces, Monitors, System, Launchers, Modes, Windows, and PowerToys. The exact labels can be refined during PRD and implementation.

## Consequences

- The overlay becomes easier to scan by task.
- The parser or data preparation layer needs command-to-group classification.
- Curated Windows and PowerToys shortcuts can use the same grouping model.
