# ADR 0004: Use Toggleable Overlay Behavior

## Status

Accepted

## Context

The keydeck may contain enough shortcuts that the user needs time to scan, compare, and learn them. A momentary hold-to-view overlay would be harder to implement through GlazeWM and Zebar and less comfortable for reading dense content.

## Decision

The first version of the keydeck will be toggleable.

Invoking the keydeck from the bar should show the overlay. Pressing `Esc` with no active search text, clicking the dim backdrop, or using an explicit close affordance should hide it.

The overlay should not close merely because it loses focus.

## Consequences

- The overlay can support denser content than a momentary guide.
- Implementation needs reliable show/hide state.
- The overlay should not trap the user; `Esc` must close it when search is empty.
- The user can keep the reference visible while interacting with other windows.
- Hold-to-view behavior is deferred.
