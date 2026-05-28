import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { test } from "node:test";
import vm from "node:vm";

const packRoot = resolve("pack/operator-dark-keydeck");
const zpackPath = join(packRoot, "zpack.json");
const installScriptPath = resolve("scripts/install-keydeck.ps1");

test("zebar pack defines the keydeck popup preset and narrow helper shell privilege", () => {
  const zpack = JSON.parse(readFileSync(zpackPath, "utf8"));
  const widget = zpack.widgets.find((candidate) => candidate.name === "keydeck");
  assert.equal(zpack.name, "operator-dark-keydeck");
  assert.ok(widget, "missing keydeck widget");
  assert.equal(widget.htmlPath, "./index.html");
  assert.equal(widget.zOrder, "top_most");
  assert.equal(widget.transparent, true);
  assert.equal(widget.focused, true);
  assert.deepEqual(widget.includeFiles, [
    "index.html",
    "style.css",
    "app.browser.js",
    "fixture-data.browser.js",
    "keydeck-config.browser.js"
  ]);

  const preset = widget.presets.find((candidate) => candidate.name === "popup");
  assert.ok(preset, "missing popup preset");
  assert.equal(preset.anchor, "top_left");
  assert.equal(preset.width, "100%");
  assert.equal(preset.height, "100%");
  assert.deepEqual(preset.monitorSelection, { type: "primary" });

  assert.deepEqual(widget.privileges.shellCommands, [
    {
      program: "cmd.exe",
      argsRegex: "^/c .*operator-dark-keydeck[\\\\/]scripts[\\\\/]run-keydeck-helper\\.cmd$"
    }
  ]);
});

test("install script copies only keydeck pack files and is idempotent", () => {
  const tempRoot = mkdtempSync(join(tmpdir(), "keydeck-install-"));

  try {
    const barRoot = join(tempRoot, "operator-dark-bar");
    writeBarFixture(barRoot);

    runInstall(tempRoot);
    runInstall(tempRoot);

    const keydeckRoot = join(tempRoot, "operator-dark-keydeck");
    assert.deepEqual(listRelativeFiles(keydeckRoot), [
      "app.browser.js",
      "fixture-data.browser.js",
      "index.html",
      "keydeck-config.browser.js",
      "style.css",
      "zpack.json"
    ]);
    assert.equal(existsSync(join(tempRoot, "operator-dark-keydeck", "src")), false);

    const config = readFileSync(join(keydeckRoot, "keydeck-config.browser.js"), "utf8");
    const configContext = { window: {} };
    vm.runInNewContext(config, configContext);
    assert.equal(configContext.window.KEYDECK_HELPER_COMMAND.program, "cmd.exe");
    const helperArgs = Array.from(configContext.window.KEYDECK_HELPER_COMMAND.args);
    assert.equal(helperArgs[0], "/c");
    assert.match(helperArgs[1], /operator-dark-keydeck\\scripts\\run-keydeck-helper\.cmd$/);

    const barHtml = readFileSync(join(barRoot, "index.html"), "utf8");
    assert.equal((barHtml.match(/openKeydeck/g) ?? []).length, 2);
    assert.equal((barHtml.match(/KEYS/g) ?? []).length, 1);
    assert.match(barHtml, /startWidgetPreset\('keydeck', 'popup', \{ packId: 'operator-dark-keydeck' \}\)/);

    const barCss = readFileSync(join(barRoot, "styles.css"), "utf8");
    assert.equal((barCss.match(/\.keydeck-trigger/g) ?? []).length, 2);

    const barZpack = JSON.parse(readFileSync(join(barRoot, "zpack.json"), "utf8"));
    assert.equal(barZpack.widgets[0].caching.defaultDuration, 0);
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test("install check mode reports missing bar config without copying pack files", () => {
  const tempRoot = mkdtempSync(join(tmpdir(), "keydeck-install-missing-bar-"));

  try {
    assert.throws(() => runInstall(tempRoot, "-Check"), /operator-dark-bar/);
    assert.equal(existsSync(join(tempRoot, "operator-dark-keydeck")), false);
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

function runInstall(targetRoot, ...extraArgs) {
  const args = [
    "-NoProfile",
    "-ExecutionPolicy",
    "Bypass",
    "-File",
    installScriptPath,
    "-SourceRoot",
    resolve("."),
    "-TargetRoot",
    targetRoot,
    ...extraArgs
  ];

  return execFileSync("powershell.exe", args, { encoding: "utf8" });
}

function writeBarFixture(barRoot) {
  mkdirSync(barRoot, { recursive: true });
  writeFileSync(join(barRoot, ".keep"), "");
  writeFileSync(join(barRoot, "index.html"), [
    "<section className=\"right\">",
    "  <Status label=\"CPU\" value={percent(output.cpu?.usage)} />",
    "  <div className=\"clock\">{output.date?.formatted ?? '--- -- --- --:--'}</div>",
    "</section>"
  ].join("\n"));
  writeFileSync(join(barRoot, "styles.css"), [
    ".right {",
    "  justify-content: flex-end;",
    "  gap: 16px;",
    "}"
  ].join("\n"));
  writeFileSync(join(barRoot, "zpack.json"), JSON.stringify({
    name: "operator-dark-bar",
    widgets: [
      {
        name: "topbar",
        caching: {
          defaultDuration: 604800,
          rules: []
        }
      }
    ]
  }, null, 2));
}

function listRelativeFiles(root) {
  const files = [];
  collectFiles(root, "", files);
  return files.sort();
}

function collectFiles(root, relativeRoot, files) {
  for (const entry of readdirSync(join(root, relativeRoot))) {
    const relativePath = relativeRoot ? join(relativeRoot, entry) : entry;
    const fullPath = join(root, relativePath);

    if (statSync(fullPath).isDirectory()) {
      collectFiles(root, relativePath, files);
    } else {
      files.push(relativePath.replaceAll("\\", "/"));
    }
  }
}
