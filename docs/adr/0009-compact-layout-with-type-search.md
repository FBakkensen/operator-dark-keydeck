# ADR 0009: Use Compact Groups with Type-to-Search

## Status

Accepted

## Context

The overlay must display all active GlazeWM bindings plus curated Windows and PowerToys shortcuts. A spacious layout would waste screen space and make scanning harder. At the same time, the user wants quick access to a specific shortcut without navigating to a visible input field.

## Decision

The v1 layout will use compact multi-column semantic groups.

The overlay will support fuzzy search by direct typing. There should be no dedicated search input box in the default UI. Typing should filter or prioritize matching shortcuts and groups.

Search filters the shortcut list down to matching shortcuts and groups. Empty search restores the full grouped view.

Search matching should consider action labels, key chords, group names, and sources.

Search should use simple deterministic fuzzy matching rather than strict substring matching.

Search should preserve normal source and group order while hiding non-matching shortcuts and empty groups.

While search text is active, the header should show compact search state, such as the current query and result count.

If search text is active, `Esc` clears the search text first. If search is already empty, `Esc` closes the overlay.

`Backspace` deletes the last search character while search text is active.

The UI should show one compact control hint, such as `Type to search - Esc closes`.

## Consequences

- The interface can stay dense and keyboard-friendly.
- Search state needs visible feedback even without an input box.
- The implementation must make search state and `Esc` behavior clear enough to avoid accidental closes.
- Type-to-search introduces limited keyboard handling while preserving the non-launcher boundary.
