# PRD: Operator Dark Keydeck

## Summary

`operator-dark-keydeck` is an on-demand Zebar popup widget that shows a compact, searchable reference of the user's active GlazeWM shortcuts plus curated Windows and PowerToys shortcuts.

The product is a reference surface only. It does not execute commands, act as a launcher, replace the taskbar, or manage system controls.

## Goals

- Make active desktop shortcuts easy to discover and remember.
- Use the active GlazeWM config as the source for GlazeWM shortcuts.
- Show only shortcuts expected to work on the current machine.
- Keep v1 small, buildless, local, and easy to revert.
- Follow Zebar's widget-to-widget popup model.

## Users

Primary user: a Windows/GlazeWM/Zebar user running a hidden Windows taskbar and an OperatorDark-style Zebar bar.

## V1 Scope

### Invocation

- Add a compact `KEYS` trigger to the right side of `operator-dark-bar`, near the existing status indicators.
- Clicking `KEYS` opens the `operator-dark-keydeck` popup through Zebar's widget API.
- GlazeWM keybinding invocation is deferred to v2.

### Popup

- Show a transparent full-screen widget window on the target monitor.
- Draw a dimmed backdrop and centered panel in the widget content.
- Title the overlay `Keydeck`.
- Request keyboard focus when opened.
- Open on the active/focused monitor where practical.
- Prevent duplicate keydeck popups when possible.
- Do not close on blur.

### Close Behavior

- Close via close button.
- Close via backdrop click.
- `Esc` closes only when search is empty.
- If search text is active, `Esc` clears the search text first.

### Shortcut Sources

- GlazeWM shortcuts are loaded at runtime from `~/.glzr/glazewm/config.yaml`.
- Windows and PowerToys shortcuts live in one curated YAML file in this repo.
- PowerToys shortcuts included in the initial curated list must be verified from local PowerToys settings before inclusion.
- V1 does not parse PowerToys settings at runtime.

### Helper

- Use a Node.js runtime helper invoked through Zebar shell privileges.
- Helper reads GlazeWM YAML and curated YAML.
- Helper returns normalized shortcut JSON on stdout.
- Helper writes diagnostics to stderr.
- Helper stdout must remain clean JSON.
- Shortcut data loads once each time the overlay opens.
- Load failures show an explicit in-overlay error state with concise diagnostics.

### Data Model

Normalized shortcut rows include:

- `source`: `GlazeWM`, `Windows`, or `PowerToys`
- `group`: semantic group
- `keys`: one or more normalized key chords
- `label`: user-facing action label
- optional raw/debug fields for helper internals, not shown in v1 UI

Curated YAML is nested by source, then group, then shortcuts. Curated key strings use lowercase GlazeWM-style notation such as `win+a` or `alt+space`.

### Display

- Use top-level source sections: `GlazeWM`, `Windows`, `PowerToys`.
- Use semantic groups inside each source.
- Show all active GlazeWM bindings.
- Shortcut rows show only key chord and action label.
- Normalize key chords to Windows-style title-case display, such as `Alt+Shift+1`.
- Multiple equivalent bindings display in one row, such as `Alt+H / Alt+Left`.
- Multi-command GlazeWM bindings display as one combined action row.

### Search

- Type directly to search; no visible input box.
- Show compact search state in the header, including query and result count.
- Use simple deterministic fuzzy matching.
- Match action labels, key chords, group names, and source names.
- Preserve normal source/group order while hiding non-matches and empty groups.
- `Backspace` deletes the last search character while search text is active.
- Empty search restores the full grouped view.

## V1 Non-Goals

- GlazeWM keybinding invocation
- File-signal, HTTP, or automation bridge for keyboard invocation
- Command launcher behavior
- Executing shortcut actions from the overlay
- Copying shortcut rows
- AI-assisted labeling or grouping
- Runtime PowerToys settings parsing
- Runtime Windows shortcut discovery
- Full Windows shortcut encyclopedia
- App-specific shortcut catalogs
- Frontend build or bundler
- Symlink-based install
- Always-running hidden keydeck popup
- Auto-close on blur

## Acceptance Criteria

- Clicking `KEYS` in `operator-dark-bar` opens `Keydeck`.
- Keydeck displays all active GlazeWM keybindings from `~/.glzr/glazewm/config.yaml`.
- Keydeck displays curated Windows and verified PowerToys shortcuts.
- Shortcuts are grouped by source and semantic group.
- Type-to-search filters results without an input box.
- `Backspace`, `Esc`, close button, and backdrop close work as specified.
- Invalid curated YAML fails loading with an explicit error.
- Unknown GlazeWM commands remain visible with fallback labels and fallback grouping.
- Helper tests pass.
- Installed Zebar runtime verification passes or documents any Zebar limitation.

## Verification

Automated helper tests should cover:

- GlazeWM YAML parsing
- Curated YAML schema validation
- Shortcut chord normalization
- GlazeWM command label derivation
- Multi-command combined labels
- Multiple equivalent bindings per row
- Semantic grouping
- Fuzzy search matching helpers, if implemented outside the widget
- Clean JSON stdout behavior

Runtime verification should cover:

- Bar trigger opens keydeck
- Widget shell privilege allows helper execution
- Shortcut data loads from current local files
- Transparent backdrop and centered panel render correctly
- Popup receives focus
- Type-to-search, `Backspace`, and `Esc` behavior
- Close button and backdrop click
- Duplicate popup prevention or documented limitation
- Target monitor behavior or documented limitation

## Installation

The repo should include an idempotent install/update script that:

- Copies the keydeck Zebar pack to `~/.glzr/zebar/operator-dark-keydeck`
- Applies or checks the `operator-dark-bar` `KEYS` trigger integration
- Avoids broad rewrites of unrelated `.glzr` configuration
- Leaves the source repo at `~/repo/operator-dark-keydeck`

## Initial Curated Shortcuts

The initial curated list should be small and verified. Current local PowerToys evidence supports:

- PowerToys Run: `alt+space`
- Shortcut Guide: `win+shift+/`
- Always On Top: `win+ctrl+t`

Windows shortcuts should start with high-confidence system shortcuts the user actively wants or is expected to use, including `win+a` for Quick Settings.

## Future Considerations

- GlazeWM keybinding invocation.
- AI-assisted labeling or grouping for unknown/complex shortcuts.
- Runtime PowerToys settings parsing.
- User preference for blur-close.
- Optional row copy behavior.
- Additional app-specific shortcut catalogs.
