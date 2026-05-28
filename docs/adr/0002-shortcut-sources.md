# ADR 0002: Use Active Runtime Shortcut Sources

## Status

Accepted

## Context

The keydeck must be trustworthy. If it displays shortcuts that do not work, it becomes noise instead of a useful memory aid.

GlazeWM shortcuts are already defined in the user's active GlazeWM configuration. Windows and PowerToys shortcuts do not have a single reliable local source of truth that can be parsed in the same way.

Zebar widgets are rendered with web technologies in native webviews. Zebar also exposes permission-gated shell APIs such as `shellExec` and `shellSpawn`, which can be used to call local helper commands.

## Decision

Shortcut data will load at runtime through a privileged local helper command.

GlazeWM shortcuts will be read from `~/.glzr/glazewm/config.yaml` by the helper.

Windows and PowerToys shortcuts will be maintained together in one curated YAML file in this repository. The curated entries should include only shortcuts expected to work on the user's current machine.

The curated YAML should be nested by source, then group, then shortcuts, mirroring the v1 UI structure.

Curated shortcut keys should use lowercase GlazeWM-style key strings, such as `win+a` or `alt+space`. The helper is responsible for display normalization.

Curated shortcut entries should support multiple equivalent key strings per action.

V1 should ship with a small initial curated Windows and PowerToys shortcut list.

PowerToys shortcuts in the initial curated list should be verified from local PowerToys settings before inclusion.

V1 will not parse PowerToys settings at runtime. Verified PowerToys shortcuts are copied into curated YAML.

Curated shortcut entries must be validated strictly. Invalid curated data should fail loading with an explicit error.

The overlay will not include suggested, default, or encyclopedia-style shortcuts unless they are intentionally added as active/current shortcuts.

The widget should consume normalized JSON returned by the helper. There should be no required build-time generation step for shortcut data.

Shortcut data should load once each time the overlay opens. The overlay should not repeatedly call the helper while the user is typing/searching.

## Consequences

- Displayed shortcuts should remain high trust.
- GlazeWM shortcut drift is reduced by reading the active config at runtime.
- Windows and PowerToys shortcut coverage is intentionally selective.
- A future parser for PowerToys or other tools can be added only if it has a reliable local source.
- The widget pack must declare narrowly scoped shell command privileges.
- Runtime load failures need clear in-overlay error handling.
- Config changes made while the overlay is open are picked up the next time it opens.
