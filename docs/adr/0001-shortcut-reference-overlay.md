# ADR 0001: Build a Shortcut Reference Overlay

## Status

Accepted

## Context

The user hides the Windows taskbar and uses an OperatorDark-style Zebar bar with GlazeWM. This creates a need for a discoverable way to remember GlazeWM and Windows shortcuts without reintroducing taskbar-style UI.

There is a temptation to make the overlay a broader command center with launchers, toggles, audio controls, and workspace actions. That would increase scope and blur the product boundary.

## Decision

`operator-dark-keydeck` will start as a dedicated shortcut reference overlay.

It will show shortcut groups and actions, but it will not execute those actions itself. GlazeWM and Windows remain the systems responsible for handling shortcuts.

V1 mouse interaction inside the overlay is limited to closing the popup. Shortcut rows should not execute actions or copy text.

## Consequences

- The first PRD can stay narrow and testable.
- The overlay can be generated from or aligned with existing shortcut configuration.
- Launcher, audio, and system-control features are out of scope for the initial product.
- Future command-center behavior would require a separate decision.
