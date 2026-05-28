# Tasks: Operator Dark Keydeck V1

This plan is organized as vertical slices. Each technical slice must leave the repo closer to a working product path, not just a detached layer. Use TDD for implementation slices: write the failing automated test or scripted verifier first, implement the smallest production change, refactor with tests green, then update this file.

## Status Legend

- `Ready`: next eligible work
- `Pending`: planned but not yet eligible
- `Blocked`: waiting on a prior slice or runtime evidence
- `Done`: implemented, verified, and documented

## TDD Rules

- Start every implementation slice with a red test or failing scripted verifier.
- Keep helper behavior testable outside Zebar before wiring runtime APIs.
- Keep stdout JSON-clean for helper tests; diagnostics belong on stderr.
- Prefer fixture-based tests over touching live `~/.glzr` state.
- Runtime Zebar checks are required only after the install/integration slices are ready.
- Do not add a frontend bundler. The widget remains buildless HTML, CSS, and JavaScript.

## Phase 1: Helper Data Pipeline

### T001 - Helper Skeleton and Clean JSON Contract

- Status: `Done`
- Kind: implementation
- Vertical outcome: Running the Node helper from the command line returns valid normalized JSON for empty fixture inputs and no non-JSON stdout noise.
- PRD coverage: Node runtime helper, clean stdout, stderr diagnostics, helper tests.
- Red tests:
  - `npm test` fails because no helper CLI exists.
  - A CLI contract test expects `stdout` to parse as JSON.
  - A CLI contract test expects diagnostics to use `stderr`, not `stdout`.
- Implementation:
  - Add minimal `package.json` with helper/test scripts and no frontend build pipeline.
  - Add helper entry point, fixture paths, and a normalized response shape.
  - Add focused test runner setup for helper tests.
- Acceptance:
  - `npm test` passes.
  - `node <helper>` returns valid JSON on stdout for empty fixture files.
  - Git status contains only intentional source, fixture, and test files.

### T002 - Curated Windows and PowerToys Shortcuts

- Status: `Done`
- Kind: implementation
- Vertical outcome: The helper loads curated Windows and verified PowerToys shortcuts from repo YAML and emits normalized rows.
- PRD coverage: curated YAML, Windows/PowerToys sources, verified initial PowerToys shortcuts, invalid curated YAML error.
- Red tests:
  - Valid curated YAML produces `Windows` and `PowerToys` rows.
  - Invalid YAML/schema fails with a concise error.
  - `alt+space`, `win+shift+/`, `win+ctrl+t`, and `win+a` normalize to display chords.
  - Multiple equivalent key strings for one action remain one row with multiple chords.
- Implementation:
  - Add curated shortcut YAML nested by source, group, then shortcuts.
  - Add YAML parsing and schema validation in the helper.
  - Add chord display normalization.
- Acceptance:
  - `npm test` passes.
  - Helper output includes the initial curated list and rejects invalid curated fixtures.

### T003 - GlazeWM Config Parsing

- Status: `Done`
- Kind: implementation
- Vertical outcome: The helper reads a GlazeWM config fixture and emits all active keybindings as normalized `GlazeWM` rows.
- PRD coverage: runtime GlazeWM config source, all active bindings, unknown commands visible.
- Red tests:
  - A fixture with several `keybindings` entries emits every active binding.
  - Known GlazeWM commands derive user-facing labels.
  - Unknown commands stay visible with fallback label and fallback group.
  - Multi-command bindings emit one combined action row.
- Implementation:
  - Parse GlazeWM YAML from a provided path, defaulting later to `~/.glzr/glazewm/config.yaml`.
  - Add GlazeWM command label and grouping rules.
  - Preserve raw/debug fields internally without showing them in v1 UI.
- Acceptance:
  - `npm test` passes.
  - Helper output from GlazeWM fixtures contains complete normalized rows.

### T004 - Merged Shortcut Model and Ordering

- Status: `Done`
- Kind: implementation
- Vertical outcome: The helper emits one ordered model combining `GlazeWM`, `Windows`, and `PowerToys` sections exactly as the widget will render them.
- PRD coverage: top-level source sections, semantic groups, equivalent bindings, deterministic ordering.
- Red tests:
  - Source order is `GlazeWM`, `Windows`, `PowerToys`.
  - Group order is deterministic inside each source.
  - Equivalent rows combine key chords where the action and group match.
  - Empty groups are omitted from the emitted model.
- Implementation:
  - Add a merge/grouping layer after individual source parsing.
  - Keep a stable output contract for the widget.
- Acceptance:
  - `npm test` passes.
  - Helper fixture output can drive the complete widget view without extra transformation.

## Phase 2: Buildless Widget Experience

### T005 - Static Keydeck Widget Shell

- Status: `Done`
- Kind: implementation
- Vertical outcome: Opening the widget HTML with fixture data renders a centered `Keydeck` panel with source sections, groups, and rows.
- PRD coverage: buildless Zebar widget, title, centered panel, dim backdrop, compact multi-column layout.
- Red tests:
  - DOM rendering test fails until `Keydeck` title is present.
  - DOM rendering test expects source sections and shortcut rows from fixture data.
  - DOM rendering test expects error-state markup when data loading fails.
- Implementation:
  - Add buildless widget files: HTML, CSS, JavaScript.
  - Add render functions that consume the normalized helper model.
  - Add compact responsive layout without row actions.
- Acceptance:
  - `npm test` passes.
  - Opening the local HTML fixture renders the full static reference surface.

### T006 - Widget Runtime Data Loading

- Status: `Done`
- Kind: implementation
- Vertical outcome: The widget loads shortcut data once through a Zebar shell-executed Node helper and shows an explicit error state when loading fails.
- PRD coverage: shell helper invocation, load once per open, explicit in-overlay diagnostics, clean JSON parse.
- Red tests:
  - A mocked shell success renders helper data exactly once.
  - A mocked shell failure renders concise diagnostics.
  - Invalid helper JSON renders an error without crashing the widget.
- Implementation:
  - Add a thin Zebar shell adapter with a testable boundary.
  - Wire widget initialization to call the helper once.
  - Keep development fixture loading available for local tests.
- Acceptance:
  - `npm test` passes.
  - Local mocked runtime path renders success and failure states.

### T007 - Type-to-Search Interaction

- Status: `Done`
- Kind: implementation
- Vertical outcome: Typing in the overlay filters visible shortcuts without a visible input box.
- PRD coverage: direct typing, deterministic fuzzy matching, result count, Backspace, Esc clears search first.
- Red tests:
  - Fuzzy matcher finds labels, key chords, groups, and sources.
  - Search preserves source/group order while hiding non-matches and empty groups.
  - Typing updates query text and result count.
  - `Backspace` deletes the last active search character.
  - `Esc` clears an active search instead of closing.
- Implementation:
  - Add pure search/filter helpers.
  - Add keyboard handling to the widget.
  - Add compact header search state.
- Acceptance:
  - `npm test` passes.
  - Fixture HTML supports type-to-search without a visible input field.

### T008 - Close, Focus, and Popup Behavior Hooks

- Status: `Done`
- Kind: implementation
- Vertical outcome: The widget exposes correct close/focus behavior through mocked Zebar APIs before live runtime testing.
- PRD coverage: close button, backdrop click, `Esc` closes when search is empty, request focus, do not close on blur.
- Red tests:
  - Close button calls the current-widget close API.
  - Backdrop click calls close; panel click does not.
  - `Esc` with empty search calls close.
  - Blur events do not close the widget.
  - Focus request is attempted during initialization where the API supports it.
- Implementation:
  - Add popup lifecycle adapter around Zebar current-widget APIs.
  - Wire close affordance, backdrop, and empty-search `Esc`.
  - Keep API absence safe for local browser tests.
- Acceptance:
  - `npm test` passes.
  - Local fixture can be interacted with without accidental close behavior.

## Phase 3: Packaging and Installation

### T009 - Zebar Pack and Preset Definition

- Status: `Done`
- Kind: implementation
- Vertical outcome: The repo contains an installable `operator-dark-keydeck` Zebar pack with the popup preset and narrowly scoped helper shell privilege.
- PRD coverage: independent Zebar pack, transparent full-screen popup, shell privilege, active/focused monitor best effort.
- Red tests:
  - Static pack validator fails until required pack/preset files exist.
  - Validator requires the expected widget name and preset name.
  - Validator requires shell privilege to call only the Node helper path shape.
- Implementation:
  - Add Zebar pack structure for `operator-dark-keydeck`.
  - Configure transparent full-screen popup behavior where supported.
  - Document any preset fields that require runtime verification.
- Acceptance:
  - `npm test` passes.
  - Static validation confirms the pack can be copied to `~/.glzr/zebar/operator-dark-keydeck`.
  - Verified by `tests/pack-contract.test.js`.

### T010 - Idempotent Install/Update Script

- Status: `Done`
- Kind: implementation
- Vertical outcome: A script can copy the keydeck pack to a fixture `.glzr` tree and apply/check the bar trigger without broad rewrites.
- PRD coverage: idempotent install/update, source repo stays separate from live install, avoids unrelated `.glzr` rewrites.
- Red tests:
  - Fixture install copies only the keydeck pack files.
  - Running the install twice produces no duplicate files or trigger entries.
  - Missing live bar config reports a clear actionable error.
  - Existing unrelated bar config content is preserved.
- Implementation:
  - Add PowerShell install/update script with source and target parameters.
  - Add fixture-based tests for copy and trigger behavior.
  - Support dry-run or check mode if practical.
- Acceptance:
  - `npm test` passes.
  - Script succeeds against a temp fixture tree twice in a row.
  - Verified by `tests/pack-contract.test.js`.

### T011 - Operator Dark Bar KEYS Trigger Integration

- Status: `Done`
- Kind: implementation
- Vertical outcome: The install path can add or verify the `KEYS` trigger on the right side of `operator-dark-bar` and call Zebar's widget start API.
- PRD coverage: `KEYS` trigger, right-side placement, widget-to-widget popup launch, duplicate prevention where practical.
- Red tests:
  - Fixture bar missing `KEYS` receives one trigger at the intended insertion point.
  - Fixture bar with an existing trigger is left unchanged.
  - Trigger handler calls the expected keydeck widget/preset start path.
  - Duplicate-prevention hook is used when available, or limitation is documented.
- Implementation:
  - Extend install/update logic to patch or validate the bar trigger.
  - Add bar-side JavaScript handler for keydeck launch.
  - Document any Zebar API limitation that cannot be proven statically.
- Acceptance:
  - `npm test` passes.
  - Fixture bar integration is idempotent and limited to the trigger area.
  - Verified by `tests/pack-contract.test.js`.

## Phase 4: Runtime Verification and V1 Closeout

### T012 - Installed Zebar Runtime Smoke Test

- Status: `Ready`
- Kind: verification
- Blocked by: none; T009, T010, and T011 are complete.
- Vertical outcome: The installed widget opens from the real bar and either passes all runtime checks or documents exact Zebar limitations.
- PRD coverage: runtime acceptance checklist.
- Verification steps:
  - Run the install/update script against the live `.glzr` tree.
  - Restart or reload Zebar as needed.
  - Click `KEYS` in `operator-dark-bar`.
  - Confirm `Keydeck` opens on the intended monitor where practical.
  - Confirm helper shell privilege loads current local shortcuts.
  - Confirm transparent backdrop and centered panel render correctly.
  - Confirm popup receives focus.
  - Confirm type-to-search, `Backspace`, and both `Esc` states.
  - Confirm close button and backdrop click.
  - Confirm duplicate trigger behavior or document the limitation.
- Acceptance:
  - Runtime checklist is recorded in the repo.
  - Any limitation is specific, dated, and tied to observed Zebar behavior.

### T013 - V1 Regression Gate and Release Readiness

- Status: `Blocked`
- Kind: verification
- Blocked by: T012
- Vertical outcome: V1 has one repeatable local gate and a clear release/readiness note.
- PRD coverage: helper tests pass, installed runtime verification passes or documents limitations.
- Verification steps:
  - Run the full automated test suite.
  - Run install/update script in fixture mode.
  - Re-run or read back the runtime verification record.
  - Review `PRD.md`, `CONTEXT.md`, and ADRs for drift against implementation.
- Acceptance:
  - Automated gate passes.
  - Runtime evidence is current.
  - `tasks.md` statuses reflect completed and deferred work.
  - V1 non-goals remain out of scope.

## Deferred Beyond V1

- GlazeWM keybinding invocation.
- File-signal, HTTP, or automation bridge for keyboard invocation.
- Command execution or launcher behavior from rows.
- Runtime PowerToys settings parsing.
- Runtime Windows shortcut discovery.
- Full Windows shortcut encyclopedia or app-specific shortcut catalogs.
- Frontend bundler or generated widget assets.
- Auto-close on blur.
