# ADR 0017: Show Only Chord and Action in Shortcut Rows

## Status

Accepted

## Context

The keydeck is a compact shortcut reference overlay. Rows need to stay scannable, especially because v1 shows all active GlazeWM bindings plus curated Windows and PowerToys shortcuts.

GlazeWM raw commands are useful for parsing, classification, and debugging, but they are not the user's primary memory target while using the overlay.

## Decision

V1 shortcut rows will show only:

- Key chord
- Action label

Key chords should be normalized to Windows-style title-case tokens joined with `+`, such as `Alt+Shift+1` or `Win+A`.

When one action has multiple equivalent bindings, the row should show multiple chords together, such as `Alt+H / Alt+Left`. Search should still match each chord.

Raw commands, notes, and extended descriptions will not be shown in the main v1 UI.

## Consequences

- The overlay remains compact and readable.
- The normalized data may still include raw commands for classification/debugging.
- A future debug/details mode can expose raw commands if needed.
- GlazeWM bindings need formatting normalization before display.
