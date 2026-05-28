# ADR 0005: Keep Overlay Non-Launcher While Focused

## Status

Accepted

## Context

The keydeck is a shortcut reference surface, not an action launcher. It needs keyboard focus for type-to-search and `Esc`, so it cannot honestly promise transparent passthrough for all app-local shortcuts while focused.

## Decision

While focused, the keydeck captures typed characters for search and `Esc` for clear/close.

Global OS and GlazeWM shortcuts may still work depending on the runtime and shortcut type, but app-local shortcut passthrough is not guaranteed.

The overlay may reserve `Esc` for closing itself. It may also provide a visible close affordance. It should not execute actions from the shortcut list.

The overlay may listen for typed characters to drive fuzzy search. This search behavior must not execute listed shortcuts.

The popup should request keyboard focus on open so close and search behavior are reliable.

## Consequences

- The overlay remains a passive reference.
- GlazeWM and Windows remain responsible for shortcut behavior.
- The implementation must avoid broad keyboard capture except for explicit close and type-to-search behavior.
- The UI should not claim that every shortcut remains executable while the popup has focus.
- Some global shortcuts may change focused windows while the overlay is visible; this is acceptable for v1.
