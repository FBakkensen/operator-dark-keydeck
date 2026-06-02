import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { JSDOM } from "jsdom";

import {
  createZebarLifecycle,
  createZebarShellDataLoader,
  filterShortcutModel,
  initializeKeydeck,
  renderKeydeck
} from "../src/widget/app.js";

const widgetIndexPath = resolve("src/widget/index.html");
const widgetStylePath = resolve("src/widget/style.css");

const fixtureModel = {
  schemaVersion: 1,
  sources: [
    {
      source: "GlazeWM",
      groups: [
        {
          group: "Focus",
          shortcuts: [
            { keys: ["Alt+H"], label: "Focus Left" },
            { keys: ["Alt+L"], label: "Focus Right" }
          ]
        },
        {
          group: "Window Management",
          shortcuts: [
            { keys: ["Alt+Shift+H", "Alt+Shift+Left"], label: "Move Window Left" }
          ]
        }
      ]
    },
    {
      source: "Windows",
      groups: [
        {
          group: "System",
          shortcuts: [
            { keys: ["Win+A"], label: "Open Quick Settings" }
          ]
        }
      ]
    },
    {
      source: "PowerToys",
      groups: [
        {
          group: "Launcher",
          shortcuts: [
            { keys: ["Alt+Space"], label: "Open PowerToys Run" }
          ]
        }
      ]
    }
  ]
};

const oversizedSourceModel = {
  schemaVersion: 1,
  sources: [
    {
      source: "GlazeWM",
      groups: [
        {
          group: "Focus",
          shortcuts: Array.from({ length: 8 }, (_, index) => ({
            keys: [`Alt+${index}`],
            label: `Focus ${index}`
          }))
        },
        {
          group: "Window Management",
          shortcuts: Array.from({ length: 8 }, (_, index) => ({
            keys: [`Alt+Shift+${index}`],
            label: `Move Window ${index}`
          }))
        },
        {
          group: "Workspaces",
          shortcuts: Array.from({ length: 8 }, (_, index) => ({
            keys: [`Alt+${index + 1}`],
            label: `Workspace ${index + 1}`
          }))
        }
      ]
    },
    {
      source: "Windows",
      groups: fixtureModel.sources[1].groups
    },
    {
      source: "PowerToys",
      groups: fixtureModel.sources[2].groups
    }
  ]
};

const unsplittableDominantModel = {
  schemaVersion: 1,
  sources: [
    {
      source: "Windows",
      groups: fixtureModel.sources[1].groups
    },
    {
      source: "PowerToys",
      groups: [
        {
          group: "Launcher",
          shortcuts: Array.from({ length: 12 }, (_, index) => ({
            keys: [`Alt+Space+${index}`],
            label: `PowerToys Action ${index}`
          }))
        }
      ]
    }
  ]
};

test("widget renders the static Keydeck shell from shortcut model data", () => {
  const dom = createDom();

  renderKeydeck(dom.window.document.querySelector("#app"), fixtureModel);

  assert.equal(dom.window.document.querySelector(".keydeck-title")?.textContent, "Keydeck");
  assert.deepEqual(
    [...dom.window.document.querySelectorAll(".source-title")].map((node) => node.textContent),
    ["GlazeWM", "Windows", "PowerToys"]
  );
  assert.ok(findText(dom, "Focus Left"));
  assert.ok(findText(dom, "Alt+Shift+Left"));
  assert.ok(findText(dom, "Open PowerToys Run"));
});

test("widget index imports Zebar in runtime and keeps local fixture fallback", async () => {
  const html = readFileSync(widgetIndexPath, "utf8");
  const browserApp = readFileSync(resolve("src/widget/app.browser.js"), "utf8");

  assert.match(html, /type=["']module["']/);
  assert.match(html, /import \* as zebar from "https:\/\/esm\.sh\/zebar@3\.0"/);
  assert.match(html, /bootstrapKeydeck/);
  assert.match(html, /app\.browser\.js/);
  assert.match(html, /fixture-data\.browser\.js/);
  assert.match(browserApp, /function balanceSourceSections/);

  const dom = await JSDOM.fromFile(widgetIndexPath, {
    resources: "usable",
    runScripts: "dangerously",
    pretendToBeVisual: true
  });

  await waitFor(() => findText(dom, "Open PowerToys Run"));

  assert.equal(dom.window.document.querySelector(".keydeck-title")?.textContent, "Keydeck");
  assert.ok(findText(dom, "GlazeWM"));
  assert.ok(findText(dom, "Win+Shift+/"));
});

test("widget CSS keeps shortcut labels single-line and lets key chips wrap", () => {
  const css = readFileSync(widgetStylePath, "utf8");

  assert.match(css, /\.shortcut-label\s*{[^}]*white-space:\s*nowrap;/s);
  assert.match(css, /\.shortcut-keys\s*{[^}]*flex-wrap:\s*nowrap;/s);
  assert.match(css, /\.shortcut-keys\s*{[^}]*white-space:\s*nowrap;/s);
  assert.match(css, /\.shortcut-row\s*{[^}]*display:\s*flex;/s);
  assert.match(css, /\.shortcut-row\s*{[^}]*flex-wrap:\s*nowrap;/s);
  assert.match(css, /grid-template-columns:\s*repeat\(var\(--source-column-count,\s*3\),\s*minmax\(0,\s*1fr\)\)/s);
  assert.match(css, /\.source-column\s*{[^}]*align-content:\s*start;/s);
  assert.doesNotMatch(css, /\.source-grid\[data-column-count="2"\]\s+\.source-section:nth-child\(3\)/s);
  assert.doesNotMatch(css, /\.shortcut-row\s*{[^}]*grid-template-columns:/s);
});

test("runtime layout splits an oversized source across two columns", async () => {
  const dom = createDom();
  const clientWidth = Object.getOwnPropertyDescriptor(dom.window.HTMLElement.prototype, "clientWidth");

  Object.defineProperty(dom.window.HTMLElement.prototype, "clientWidth", {
    configurable: true,
    get() {
      return this.classList?.contains("source-grid") ? 920 : 0;
    }
  });

  try {
    await initializeKeydeck({
      document: dom.window.document,
      window: dom.window,
      root: dom.window.document.querySelector("#app"),
      dataLoader: async () => oversizedSourceModel,
      lifecycle: {}
    });
  } finally {
    if (clientWidth) {
      Object.defineProperty(dom.window.HTMLElement.prototype, "clientWidth", clientWidth);
    } else {
      delete dom.window.HTMLElement.prototype.clientWidth;
    }
  }

  const grid = dom.window.document.querySelector(".source-grid");
  const columns = [...dom.window.document.querySelectorAll(".source-column")];

  assert.equal(grid.dataset.columnCount, "2");
  assert.equal(columns.length, 2);
  assert.deepEqual(
    columns.map((column) => [...column.querySelectorAll(".source-title")].map((title) => title.textContent)),
    [["GlazeWM"], ["GlazeWM", "Windows", "PowerToys"]]
  );
});

test("runtime layout keeps both columns populated when the dominant source has a single group", async () => {
  const dom = createDom();
  const clientWidth = Object.getOwnPropertyDescriptor(dom.window.HTMLElement.prototype, "clientWidth");

  Object.defineProperty(dom.window.HTMLElement.prototype, "clientWidth", {
    configurable: true,
    get() {
      return this.classList?.contains("source-grid") ? 920 : 0;
    }
  });

  try {
    await initializeKeydeck({
      document: dom.window.document,
      window: dom.window,
      root: dom.window.document.querySelector("#app"),
      dataLoader: async () => unsplittableDominantModel,
      lifecycle: {}
    });
  } finally {
    if (clientWidth) {
      Object.defineProperty(dom.window.HTMLElement.prototype, "clientWidth", clientWidth);
    } else {
      delete dom.window.HTMLElement.prototype.clientWidth;
    }
  }

  const grid = dom.window.document.querySelector(".source-grid");
  const columns = [...dom.window.document.querySelectorAll(".source-column")];

  assert.equal(grid.dataset.columnCount, "2");
  assert.equal(columns.length, 2);
  columns.forEach((column) => assert.ok(column.querySelector(".source-section"), "column is not empty"));
  assert.deepEqual(
    columns.map((column) => [...column.querySelectorAll(".source-title")].map((title) => title.textContent)),
    [["Windows"], ["PowerToys"]]
  );
});

test("widget renders a concise error state when data loading fails", () => {
  const dom = createDom();

  renderKeydeck(dom.window.document.querySelector("#app"), null, {
    error: "Helper returned invalid JSON"
  });

  assert.equal(dom.window.document.querySelector(".keydeck-title")?.textContent, "Keydeck");
  assert.match(dom.window.document.querySelector("[role='alert']")?.textContent ?? "", /Helper returned invalid JSON/);
});

test("runtime initialization loads helper data once and renders it", async () => {
  const dom = createDom();
  let calls = 0;

  await initializeKeydeck({
    document: dom.window.document,
    window: dom.window,
    root: dom.window.document.querySelector("#app"),
    dataLoader: async () => {
      calls += 1;
      return fixtureModel;
    }
  });

  assert.equal(calls, 1);
  assert.ok(findText(dom, "Open Quick Settings"));

  dom.window.document.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "r" }));
  assert.equal(calls, 1);
});

test("shell data loader parses stdout and reports shell and JSON failures", async () => {
  const shellCalls = [];
  const loader = createZebarShellDataLoader({
    shellExec: async (...args) => {
      shellCalls.push(args);
      return { stdout: JSON.stringify(fixtureModel), stderr: "" };
    },
    command: {
      program: "cmd.exe",
      args: [
        "/c",
        "C:\\Users\\FlemmingBK\\repo\\operator-dark-keydeck\\scripts\\run-keydeck-helper.cmd"
      ]
    }
  });

  assert.deepEqual(await loader(), fixtureModel);
  assert.deepEqual(shellCalls, [[
    "cmd.exe",
    [
      "/c",
      "C:\\Users\\FlemmingBK\\repo\\operator-dark-keydeck\\scripts\\run-keydeck-helper.cmd"
    ]
  ]]);

  const failedShellLoader = createZebarShellDataLoader({
    shellExec: async () => ({ stdout: "", stderr: "no permission", exitCode: 1 }),
    command: "node src/helper/cli.js"
  });
  await assert.rejects(failedShellLoader(), /no permission/);

  const invalidJsonLoader = createZebarShellDataLoader({
    shellExec: async () => ({ stdout: "not-json", stderr: "" }),
    command: "node src/helper/cli.js"
  });
  await assert.rejects(invalidJsonLoader(), /invalid JSON/);
});

test("search filters labels, keys, groups, and sources while preserving order", () => {
  assert.deepEqual(
    filterShortcutModel(fixtureModel, "alt shift").sources[0].groups[0].shortcuts,
    [{ keys: ["Alt+Shift+H", "Alt+Shift+Left"], label: "Move Window Left" }]
  );

  const sourceMatch = filterShortcutModel(fixtureModel, "pow run");
  assert.deepEqual(sourceMatch.sources.map((source) => source.source), ["PowerToys"]);
  assert.equal(sourceMatch.sources[0].groups[0].shortcuts[0].label, "Open PowerToys Run");

  const groupMatch = filterShortcutModel(fixtureModel, "system");
  assert.deepEqual(groupMatch.sources.map((source) => source.source), ["Windows"]);
  assert.equal(groupMatch.sources[0].groups[0].shortcuts[0].label, "Open Quick Settings");
});

test("keyboard search updates query, count, Backspace, and Esc clear behavior", async () => {
  const dom = createDom();
  let closed = 0;

  await initializeKeydeck({
    document: dom.window.document,
    window: dom.window,
    root: dom.window.document.querySelector("#app"),
    dataLoader: async () => fixtureModel,
    lifecycle: { close: () => { closed += 1; } }
  });

  press(dom, "q");
  press(dom, "u");
  assert.match(dom.window.document.querySelector(".search-state")?.textContent ?? "", /qu/);
  assert.match(dom.window.document.querySelector(".search-state")?.textContent ?? "", /1 result/);
  assert.ok(findText(dom, "Open Quick Settings"));
  assert.equal(findText(dom, "Focus Left"), false);

  press(dom, "Backspace");
  assert.match(dom.window.document.querySelector(".search-state")?.textContent ?? "", /q/);

  press(dom, "Escape");
  assert.match(dom.window.document.querySelector(".search-state")?.textContent ?? "", /Type to search/);
  assert.equal(closed, 0);

  press(dom, "Escape");
  assert.equal(closed, 1);
});

test("close, backdrop, panel, blur, and focus lifecycle hooks are wired", async () => {
  const dom = createDom();
  let closed = 0;
  let focused = 0;

  await initializeKeydeck({
    document: dom.window.document,
    window: dom.window,
    root: dom.window.document.querySelector("#app"),
    dataLoader: async () => fixtureModel,
    lifecycle: {
      close: () => { closed += 1; },
      requestFocus: () => { focused += 1; }
    }
  });

  assert.equal(focused, 1);

  dom.window.document.querySelector(".keydeck-panel").click();
  assert.equal(closed, 0);

  dom.window.dispatchEvent(new dom.window.Event("blur"));
  assert.equal(closed, 0);

  dom.window.document.querySelector(".close-button").click();
  assert.equal(closed, 1);

  dom.window.document.querySelector(".keydeck-backdrop").click();
  assert.equal(closed, 2);
});

test("zebar lifecycle uses the current widget Tauri window API", async () => {
  let closed = 0;
  let focused = 0;
  const lifecycle = createZebarLifecycle({
    currentWidget: () => ({
      window: {
        tauri: {
          close: async () => { closed += 1; },
          setFocus: async () => { focused += 1; }
        }
      }
    })
  });

  await lifecycle.close();
  await lifecycle.requestFocus();

  assert.equal(closed, 1);
  assert.equal(focused, 1);
});

function createDom() {
  return new JSDOM("<!doctype html><main id=\"app\"></main>", {
    url: "file:///keydeck/index.html",
    pretendToBeVisual: true
  });
}

function press(dom, key) {
  dom.window.document.dispatchEvent(new dom.window.KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true
  }));
}

function findText(dom, text) {
  return dom.window.document.body.textContent.includes(text);
}

async function waitFor(predicate) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (predicate()) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }

  assert.fail("timed out waiting for condition");
}
