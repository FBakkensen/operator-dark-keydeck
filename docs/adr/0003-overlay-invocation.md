# ADR 0003: Invoke Keydeck from Zebar in V1

## Status

Accepted

## Context

The keydeck exists to help the user remember keyboard shortcuts while using a GlazeWM-centered desktop. Initial research found that Zebar supports widget-to-widget popup launch through its client API, but no documented external `zebar.exe` CLI was found for starting a specific widget preset directly from a GlazeWM keybinding.

Adding a bridge for keyboard invocation is possible, but it adds scope and coupling to v1.

## Decision

V1 invocation will be through the existing Zebar bar.

GlazeWM keybinding invocation is deferred to v2.

## Consequences

- V1 follows Zebar's supported widget-to-widget popup model.
- The overlay can be accessed without using the hidden Windows taskbar.
- The bar can advertise the feature without turning the keydeck into a permanent panel.
- V1 avoids a file-signal, HTTP, or automation bridge.
- Keyboard invocation remains a known v2 requirement.
