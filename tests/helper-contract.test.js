import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { test } from "node:test";

const helperPath = resolve("src/helper/cli.js");
const emptyFixture = resolve("tests/fixtures/empty.yaml");
const validCuratedFixture = resolve("tests/fixtures/curated-valid.yaml");
const invalidCuratedFixture = resolve("tests/fixtures/curated-invalid.yaml");
const glazewmFixture = resolve("tests/fixtures/glazewm.yaml");

test("CLI writes parseable JSON to stdout for empty fixture inputs", () => {
  const stdout = execFileSync(process.execPath, [
    helperPath,
    "--curated",
    emptyFixture,
    "--glazewm",
    emptyFixture
  ], { encoding: "utf8" });

  assert.deepEqual(JSON.parse(stdout), { schemaVersion: 1, sources: [] });
});

test("CLI writes diagnostics to stderr instead of stdout", () => {
  const result = spawnSync(process.execPath, [
    helperPath,
    "--curated",
    invalidCuratedFixture,
    "--glazewm",
    emptyFixture
  ], { encoding: "utf8" });

  assert.notEqual(result.status, 0);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /Invalid curated shortcut YAML/);
});

test("CLI emits merged source model from fixture data", () => {
  const stdout = execFileSync(process.execPath, [
    helperPath,
    "--curated",
    validCuratedFixture,
    "--glazewm",
    glazewmFixture
  ], { encoding: "utf8" });

  const model = JSON.parse(stdout);
  assert.deepEqual(model.sources.map((source) => source.source), ["GlazeWM", "Windows", "PowerToys"]);

  const windowsSystem = findGroup(model, "Windows", "System");
  assert.deepEqual(windowsSystem.shortcuts, [
    { keys: ["Win+A"], label: "Open Quick Settings" }
  ]);

  const windowsNavigation = findGroup(model, "Windows", "Navigation");
  assert.deepEqual(windowsNavigation.shortcuts, [
    { keys: ["Alt+Left", "Alt+H"], label: "Go Back" }
  ]);

  assert.ok(findShortcut(model, "PowerToys", "Launcher", "Open PowerToys Run", ["Alt+Space"]));
  assert.ok(findShortcut(model, "PowerToys", "Help", "Open Shortcut Guide", ["Win+Shift+/"]));
  assert.ok(findShortcut(model, "PowerToys", "Window Management", "Toggle Always On Top", ["Win+Ctrl+T"]));

  assert.ok(findShortcut(model, "GlazeWM", "Focus", "Focus Left", ["Alt+H"]));
  assert.ok(findShortcut(model, "GlazeWM", "Window Management", "Move Window Left", ["Alt+Shift+H", "Alt+Shift+Left"]));
  assert.ok(findShortcut(model, "GlazeWM", "Resize", "Resize Width +2%", ["Alt+R"]));
  assert.ok(findShortcut(model, "GlazeWM", "Workspaces", "Focus Workspace 1", ["Alt+1"]));
  assert.ok(findShortcut(model, "GlazeWM", "Workspaces", "Move Window To Workspace 1 / Focus Workspace 1", ["Alt+Shift+1"]));
  assert.ok(findShortcut(model, "GlazeWM", "Window Manager", "Cycle Focus", ["Alt+Space"]));
  assert.ok(findShortcut(model, "GlazeWM", "Composed Actions", "Focus Left / Resize Width -2%", ["Alt+X"]));
  assert.ok(findShortcut(model, "GlazeWM", "Other", "Custom Command --flag Value", ["Alt+U"]));
});

function findGroup(model, sourceName, groupName) {
  const source = model.sources.find((candidate) => candidate.source === sourceName);
  assert.ok(source, `missing source ${sourceName}`);
  const group = source.groups.find((candidate) => candidate.group === groupName);
  assert.ok(group, `missing group ${sourceName}/${groupName}`);
  return group;
}

function findShortcut(model, sourceName, groupName, label, keys) {
  const group = findGroup(model, sourceName, groupName);
  return group.shortcuts.find((shortcut) =>
    shortcut.label === label && assert.deepEqual(shortcut.keys, keys) === undefined
  );
}
