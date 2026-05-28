# ADR 0011: Separate Source Repository from Live Zebar Install

## Status

Accepted

## Context

Zebar discovers widget packs under `~/.glzr/zebar`, while the user wants a normal source repository at `~/repo/operator-dark-keydeck`. Developing directly inside the live config directory would blur source control, generated/runtime files, and active desktop configuration.

## Decision

The source repository will live at `~/repo/operator-dark-keydeck`.

The live Zebar widget pack will be installed or copied to `~/.glzr/zebar/operator-dark-keydeck`.

The repo will include an idempotent install/update script that installs the keydeck pack and applies or checks the `operator-dark-bar` trigger integration.

## Consequences

- The repo remains a clean development source.
- Installation/update needs an explicit copy or install step.
- The PRD should include an install/update workflow.
- Symlink-based development is not part of v1.
- The installer must avoid broad rewrites of unrelated `.glzr` configuration.
