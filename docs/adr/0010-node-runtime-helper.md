# ADR 0010: Use Node.js for the Runtime Shortcut Helper

## Status

Accepted

## Context

The keydeck should load shortcut data at overlay-open time through a privileged local helper command. Helper startup time affects perceived overlay responsiveness.

Local measurements on the user's Windows machine showed Node.js starting and reading the GlazeWM config much faster than PowerShell, PowerShell 7, or Bun for the tested one-shot helper shape.

Approximate measured averages:

- Node.js file read helper: 60 ms
- PowerShell 7 file read helper: 397 ms
- Windows PowerShell file read helper: 794 ms
- Bun file read helper: 381 ms

## Decision

The v1 runtime shortcut helper will use Node.js.

The helper should write normalized shortcut JSON to stdout and reserve stderr for diagnostics. It must avoid noisy stdout because the Zebar widget will parse stdout as JSON.

If helper execution or parsing fails, the widget should show an explicit in-overlay error state with concise diagnostics.

V1 should include focused automated tests for parsing, validation, label derivation, grouping, chord formatting, and clean JSON stdout.

## Consequences

- Runtime shortcut loading should feel responsive.
- Node.js becomes a v1 runtime prerequisite.
- Bun is not chosen for v1 despite its general performance reputation because local one-shot startup measurements were slower for this use case.
- If future measurements change, the helper runtime can be revisited.
- Helper failures must be visible to the user rather than producing a blank overlay.
- Tests protect the helper as the main data trust boundary.
