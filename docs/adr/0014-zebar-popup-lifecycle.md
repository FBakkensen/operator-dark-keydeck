# ADR 0014: Use Zebar-Native Popup Lifecycle

## Status

Accepted

## Context

The keydeck should behave like an on-demand overlay, not a permanently visible bar module. Zebar widgets run as individual webview windows. Zebar's widget API supports opening other widgets with `startWidget()` and `startWidgetPreset()`, and popup-style widgets can close themselves with `currentWidget().close()`.

Zebar documentation and release notes describe this self-closing behavior as suitable for popup widgets such as calendar or volume popups. The installed `zebar.exe` does not expose a documented external CLI for starting or stopping a specific widget preset directly from GlazeWM.

## Decision

`operator-dark-keydeck` will be an on-demand popup widget.

The existing persistent `operator-dark-bar` widget will act as the Zebar-native opener/controller. It may launch keydeck by calling `startWidgetPreset()` for the `operator-dark-keydeck` pack.

The keydeck popup will close itself through Zebar's current-widget close API when the user presses `Esc` with empty search text, clicks the dim backdrop, or clicks an explicit close affordance.

The popup will not close on blur in v1.

Repeated trigger use should not create multiple keydeck popup instances. The implementation should focus or reuse an existing popup when Zebar APIs make that possible.

The popup should request keyboard focus when opened so type-to-search and `Esc` work reliably.

## Consequences

- The overlay follows Zebar's intended widget-to-widget popup model.
- The keydeck widget does not need to stay hidden and always running.
- A bar click can open keydeck directly through the Zebar client API.
- GlazeWM keybinding invocation is deferred to v2 because no public external Zebar widget-start CLI was found and a bridge is not needed for v1.
- The existing bar becomes the v1 integration dependency for opening keydeck.
- The popup can remain visible while the user checks or tests shortcuts in other windows.
- Exact duplicate-prevention behavior must be verified against Zebar runtime behavior.
