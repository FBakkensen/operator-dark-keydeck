# ADR 0020: Require Runtime Zebar Verification

## Status

Accepted

## Context

Automated helper tests can verify shortcut parsing and normalized data output, but the keydeck also depends on Zebar runtime behavior: widget-to-widget launch, shell privileges, focus, transparent window rendering, close behavior, monitor selection, and duplicate prevention.

## Decision

V1 acceptance requires runtime verification of the installed Zebar widget integration.

The verification should cover at least:

- `KEYS` trigger opens keydeck from `operator-dark-bar`
- Keydeck loads shortcut data through the Node helper
- Type-to-search, `Backspace`, and `Esc` behave as specified
- Close button and backdrop click close the popup
- Duplicate popups are prevented or the limitation is documented
- Transparent backdrop and centered panel render correctly

## Consequences

- Helper unit tests are necessary but not sufficient.
- The PRD should include a manual/runtime acceptance checklist.
- Zebar limitations discovered during implementation must be documented rather than hidden.
