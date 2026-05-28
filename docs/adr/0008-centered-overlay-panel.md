# ADR 0008: Use a Centered Overlay Panel

## Status

Accepted

## Context

The keydeck should feel temporary and readable without becoming another permanent desktop surface. A centered panel provides enough space for grouped shortcut reference content while keeping the user's existing desktop context visible behind it.

## Decision

The keydeck will use a centered overlay panel over a dimmed desktop backdrop.

The Zebar widget window should be transparent and full-screen on its target monitor. The widget content should draw both the dimmed backdrop and the centered panel.

The panel should visually align with the existing OperatorDark Zebar bar.

## Consequences

- The overlay has a clear temporary affordance.
- The design can prioritize scanability and keyboard-reference density.
- The implementation must handle desktop-sized and smaller monitor layouts without content overflow.
- A slide-down or full-screen variant is deferred.
- The Zebar preset must support a transparent popup window.
