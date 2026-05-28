# Context

## Product

`operator-dark-keydeck` is a Zebar overlay widget for showing keyboard shortcuts.

The overlay is a reference surface, not a command launcher, taskbar replacement, or system control panel. Its first job is to help the user remember and discover GlazeWM and Windows shortcuts while keeping the current OperatorDark-style desktop setup focused.

## Terms

- **Keydeck**: The shortcut reference overlay product.
- **Overlay**: A temporary UI surface shown above the desktop when invoked.
- **Shortcut**: A key combination and its human-readable action.
- **Shortcut group**: A related set of shortcuts, such as focus, movement, workspace, resize, system, or Windows.
- **Source of truth**: The place where shortcut definitions are maintained. For GlazeWM shortcuts, this is expected to be `glazewm/config.yaml`.
- **Reference surface**: A UI that explains available shortcuts but does not execute those actions itself.

## Current Decisions

- The first version is a shortcut reference overlay only.
- GlazeWM and Windows remain responsible for executing shortcuts.
- The overlay should not expand into a broad desktop command center in the first version.
- GlazeWM shortcuts should come from `~/.glzr/glazewm/config.yaml`.
- Windows shortcuts should be maintained as a curated list in this repo.
- PowerToys shortcuts should be maintained as a curated list in this repo for v1.
- Curated Windows and PowerToys shortcuts should live together in one YAML file.
- Curated YAML should be nested by source, then group, then shortcuts.
- Curated shortcut keys should use lowercase GlazeWM-style key strings, such as `win+a`, with display normalization handled by the helper.
- Curated shortcut entries should support multiple equivalent key strings per action.
- V1 should ship with a small initial curated Windows and PowerToys shortcut list.
- PowerToys shortcuts in the initial curated list should be verified from local PowerToys settings before inclusion.
- V1 should not parse PowerToys settings at runtime; verified PowerToys shortcuts live in curated YAML.
- Every shortcut displayed by the overlay should be expected to work on the user's current machine.
- Shortcut data should load at runtime through a privileged local helper command, with no required build/generation step.
- The v1 runtime helper should use Node.js because local startup measurements were faster than PowerShell and Bun for this helper shape.
- Shortcut data should load once each time the overlay opens.
- If shortcut loading fails, v1 should show an explicit in-overlay error state with concise diagnostics.
- Invalid curated Windows or PowerToys shortcut data should fail loading with an explicit error.
- Development source should live in `~/repo/operator-dark-keydeck`; live Zebar installation should be copied to `~/.glzr/zebar/operator-dark-keydeck`.
- V1 should include an idempotent install/update script that installs the keydeck pack and applies/checks the `operator-dark-bar` trigger integration.
- V1 should be a buildless Zebar widget using HTML, CSS, and JavaScript.
- V1 should include a minimal `package.json` for helper dependencies and scripts, without adding a frontend build pipeline.
- V1 should include focused automated tests for the Node helper.
- V1 acceptance requires runtime verification of the installed Zebar widget integration.
- Keydeck should be its own Zebar widget pack named `operator-dark-keydeck`.
- Keydeck should be an on-demand popup widget launched by the existing persistent `operator-dark-bar` widget.
- V1 invocation should be through the existing Zebar bar.
- V1 scope includes modifying `operator-dark-bar` to add the `KEYS` trigger.
- The v1 bar trigger should live on the right side of `operator-dark-bar` near status indicators.
- The v1 bar trigger should use the text label `KEYS`.
- V1 should prevent multiple keydeck popup instances; repeated trigger use should focus or reuse the existing popup when possible.
- The keydeck popup should open on the active or focused monitor only.
- The keydeck popup should request keyboard focus when opened.
- The overlay title should be `Keydeck`.
- The overlay should show one compact control hint, such as `Type to search - Esc closes`.
- V1 overlay mouse interaction should be limited to the close affordance; shortcut rows should not execute or copy actions.
- GlazeWM keybinding invocation is deferred to v2.
- The first version should be toggleable: invoke once to show, invoke again or press `Esc` to hide.
- V1 should close only through explicit user action: `Esc` when search is empty or a close button. It should not close on blur.
- Clicking the dim backdrop outside the panel should close the overlay.
- While focused, the overlay captures typing for search and `Esc` for clear/close. Global OS/GlazeWM shortcuts may still work, but app-local shortcut passthrough is not guaranteed.
- V1 should show GlazeWM shortcuts plus curated Windows and PowerToys shortcut sections.
- V1 should show all active GlazeWM bindings, grouped clearly rather than hidden by default.
- The overlay should use top-level source sections for `GlazeWM`, `Windows`, and `PowerToys`, with semantic groups inside each source.
- Shortcuts should be grouped semantically by action intent, not merely by key pattern or config order.
- V1 shortcut rows should show only key chord and action label.
- Key chords should be normalized to Windows-style title-case tokens joined with `+`, such as `Alt+Shift+1`.
- GlazeWM action labels should be derived from known command rules, with a fallback for unknown commands.
- Unknown GlazeWM commands should remain visible in v1 with fallback labels and an appropriate fallback group.
- Multi-command GlazeWM bindings should display as one row per key chord with a combined action label.
- Multiple equivalent bindings for the same action should display as one row with multiple chords, and search should match each chord.
- The overlay should use a centered panel over a dimmed desktop backdrop.
- The keydeck widget window should be transparent and full-screen on its target monitor, with the widget drawing the dim backdrop and centered panel.
- The layout should use compact multi-column shortcut groups.
- The overlay should support fuzzy search by typing directly, without showing a dedicated input box.
- While searching, the header should show compact search state such as the query and result count.
- If search text is active, `Esc` should clear search first. If search is empty, `Esc` should close the overlay.
- `Backspace` should delete the last search character while search text is active.
- Search should filter the shortcut list down to matching shortcuts and groups. Empty search restores the full grouped view.
- Search should match shortcut action labels, key chords, group names, and sources.
- Search should use simple deterministic fuzzy matching rather than strict substring matching.
- Search should preserve normal source and group order while hiding non-matches.

## Future Ideas

- V2 may explore AI-assisted labeling or grouping for unknown or complex shortcuts.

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

## V1 Success Criteria

- Clicking `KEYS` in `operator-dark-bar` opens `Keydeck`.
- Keydeck displays all active GlazeWM keybindings from `~/.glzr/glazewm/config.yaml`.
- Keydeck displays curated Windows and verified PowerToys shortcuts.
- Shortcuts are grouped by source and semantic group.
- Type-to-search filters results without an input box.
- `Backspace`, `Esc`, close button, and backdrop close work as specified.
- Helper tests pass.
- Installed Zebar runtime verification passes or documents any Zebar limitation.

## Local Evidence

- PowerToys is installed and running from `C:\Program Files\PowerToys\PowerToys.exe`.
- PowerToys settings are stored under `~/AppData/Local/Microsoft/PowerToys`.
- Verified enabled PowerToys shortcuts include PowerToys Run `alt+space`, Shortcut Guide `win+shift+/`, and Always On Top `win+ctrl+t`.
