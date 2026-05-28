# ADR 0015: Place the V1 Trigger in the Bar Status Area

## Status

Accepted

## Context

V1 invocation happens through the existing `operator-dark-bar`. The trigger should be discoverable without disrupting workspace navigation or focused-window context.

The left side of the bar is workspace-oriented. The center is focused-window context. The right side already contains utility/status information such as CPU, RAM, network, battery, volume, and clock.

## Decision

V1 includes modifying `operator-dark-bar` to add the keydeck trigger.

The v1 keydeck trigger will live on the right side of `operator-dark-bar` near the status indicators.

The trigger label will be `KEYS`.

## Consequences

- The trigger is visually grouped with desktop utility controls.
- Workspace navigation remains uncluttered.
- The focused-window title area remains dedicated to context.
- The bar integration should keep the trigger compact.
- The trigger remains consistent with the current text-based bar style.
