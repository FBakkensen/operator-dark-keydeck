# ADR 0012: Use a Buildless Widget for V1

## Status

Accepted

## Context

The user's current OperatorDark Zebar bar is a buildless HTML/CSS/JavaScript widget. The keydeck should be small, local, and easy to revert. Adding a frontend bundler or compile step would increase installation and iteration complexity before the product shape is proven.

## Decision

V1 will be implemented as a buildless Zebar widget using HTML, CSS, and JavaScript.

The widget may use browser-loaded libraries only when the tradeoff is clearly justified. Core runtime shortcut loading should use the Node.js helper, not a frontend build pipeline.

The repo should still include a minimal `package.json` for helper dependencies and scripts.

## Consequences

- First implementation stays close to the existing Zebar setup.
- Install/update can remain file-copy based.
- Large framework structure is deferred.
- The code should stay disciplined because buildless files can become messy quickly.
- Package metadata does not imply a frontend bundling step.
