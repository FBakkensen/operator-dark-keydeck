# ADR 0016: Use Source Sections with Semantic Groups

## Status

Accepted

## Context

The keydeck displays shortcuts from multiple sources: active GlazeWM config, curated Windows shortcuts, and curated PowerToys shortcuts. Users need to understand where a shortcut comes from while still browsing by task.

## Decision

The overlay will use top-level source sections:

- GlazeWM
- Windows
- PowerToys

Each source section will contain semantic shortcut groups.

## Consequences

- Source boundaries remain clear.
- Semantic grouping still supports task-based scanning.
- Search can match source names and reduce the visible sections.
- The normalized shortcut data should include both `source` and `group`.
