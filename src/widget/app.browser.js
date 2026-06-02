(function () {
  const DEFAULT_HELPER_COMMAND = window.KEYDECK_HELPER_COMMAND ?? {
    program: "node",
    args: ["src/helper/cli.js"]
  };

  function renderKeydeck(root, model, options = {}) {
    const document = root.ownerDocument;
    const query = options.query ?? "";
    const error = options.error ?? "";
    const visibleModel = error ? { schemaVersion: 1, sources: [] } : filterShortcutModel(model, query);
    const shortcutCount = countShortcuts(visibleModel);

    root.replaceChildren();
    root.append(
      element(document, "div", { className: "keydeck-backdrop" }, [
        element(document, "section", {
          className: "keydeck-panel",
          role: "dialog",
          "aria-label": "Keydeck"
        }, [
          renderHeader(document, query, shortcutCount),
          error
            ? element(document, "div", { className: "error-state", role: "alert" }, [
                element(document, "strong", {}, ["Shortcut data unavailable"]),
                element(document, "span", {}, [error])
              ])
            : renderSources(document, visibleModel)
        ])
      ])
    );
  }

  function filterShortcutModel(model, query) {
    if (!model || !Array.isArray(model.sources)) {
      return { schemaVersion: 1, sources: [] };
    }

    const tokens = tokenize(query);
    if (tokens.length === 0) {
      return model;
    }

    return {
      schemaVersion: model.schemaVersion ?? 1,
      sources: model.sources
        .map((source) => ({
          source: source.source,
          groups: source.groups
            .map((group) => ({
              group: group.group,
              shortcuts: group.shortcuts.filter((shortcut) =>
                matchesShortcut(tokens, source.source, group.group, shortcut)
              )
            }))
            .filter((group) => group.shortcuts.length > 0)
        }))
        .filter((source) => source.groups.length > 0)
    };
  }

  function createZebarShellDataLoader(options = {}) {
    const shellExec = options.shellExec ?? window.zebar?.shellExec;
    const command = options.command ?? DEFAULT_HELPER_COMMAND;

    return async () => {
      if (typeof shellExec !== "function") {
        throw new Error("Zebar shell execution API is unavailable");
      }

      const { program, args } = normalizeShellCommand(command);
      const result = await shellExec(program, args);
      const stdout = typeof result === "string" ? result : result?.stdout ?? "";
      const stderr = typeof result === "string" ? "" : result?.stderr ?? "";
      const exitCode = typeof result === "string" ? 0 : result?.exitCode ?? result?.code ?? 0;

      if (exitCode !== 0) {
        throw new Error(firstLine(stderr) || `Helper exited with code ${exitCode}`);
      }

      try {
        return JSON.parse(stdout);
      } catch {
        throw new Error("Helper returned invalid JSON");
      }
    };
  }

  function createZebarLifecycle(zebar = window.zebar) {
    const currentWidget = typeof zebar?.currentWidget === "function"
      ? zebar.currentWidget()
      : zebar?.currentWidget;

  return {
    close: async () => {
      if (typeof currentWidget?.close === "function") {
        return currentWidget.close();
      }

      if (typeof currentWidget?.window?.tauri?.close === "function") {
        return currentWidget.window.tauri.close();
      }
    },
    requestFocus: async () => {
      if (typeof currentWidget?.focus === "function") {
        return currentWidget.focus();
      } else if (typeof currentWidget?.requestFocus === "function") {
        return currentWidget.requestFocus();
      } else if (typeof currentWidget?.window?.tauri?.setFocus === "function") {
        return currentWidget.window.tauri.setFocus();
      }
    }
  };
  }

  async function initializeKeydeck(options = {}) {
    const document = options.document ?? window.document;
    const root = options.root ?? document.querySelector("#app");
    const lifecycle = options.lifecycle ?? createZebarLifecycle(window.zebar);
    const dataLoader = options.dataLoader ?? createZebarShellDataLoader({ shellExec: window.zebar?.shellExec });
    const state = {
      model: null,
      query: "",
      error: ""
    };

    const rerender = () => {
      renderKeydeck(root, state.model, { query: state.query, error: state.error });
      syncSourceColumnWidth(root);
      wirePointerHandlers(root, lifecycle);
    };

    try {
      state.model = await dataLoader();
    } catch (error) {
      state.error = error.message;
    }

    rerender();
    lifecycle.requestFocus?.();

    document.addEventListener("keydown", (event) => {
      if (handleSearchKey(event, state, lifecycle)) {
        rerender();
      }
    });

    return state;
  }

  function renderHeader(document, query, shortcutCount) {
    return element(document, "header", { className: "keydeck-header" }, [
      element(document, "div", { className: "header-copy" }, [
        element(document, "h1", { className: "keydeck-title" }, ["Keydeck"]),
        element(document, "div", { className: "search-state", "aria-live": "polite" }, [
          query ? `${query} - ${shortcutCount} ${shortcutCount === 1 ? "result" : "results"}` : "Type to search - Esc closes"
        ])
      ]),
      element(document, "button", {
        className: "close-button",
        type: "button",
        "aria-label": "Close Keydeck",
        title: "Close"
      }, ["X"])
    ]);
  }

  function renderSources(document, model) {
    if (countShortcuts(model) === 0) {
      return element(document, "div", { className: "empty-state" }, ["No shortcuts match"]);
    }

    return element(document, "div", { className: "source-grid" }, model.sources.map((source) =>
      element(document, "section", { className: "source-section" }, [
        element(document, "h2", { className: "source-title" }, [source.source]),
        ...source.groups.map((group) =>
          element(document, "section", { className: "shortcut-group" }, [
            element(document, "h3", { className: "group-title" }, [group.group]),
            element(document, "div", { className: "shortcut-list" }, group.shortcuts.map((shortcut) =>
              element(document, "div", { className: "shortcut-row" }, [
                element(document, "span", { className: "shortcut-label" }, [shortcut.label]),
                element(document, "span", { className: "shortcut-keys" }, shortcut.keys.map((key) =>
                  element(document, "kbd", {}, [key])
                ))
              ])
            ))
          ])
        )
      ])
    ));
  }

  function handleSearchKey(event, state, lifecycle) {
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return false;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      if (state.query.length > 0) {
        state.query = "";
        return true;
      }

      lifecycle.close?.();
      return false;
    }

    if (event.key === "Backspace") {
      if (state.query.length === 0) return false;
      event.preventDefault();
      state.query = state.query.slice(0, -1);
      return true;
    }

    if (event.key.length === 1 && !event.isComposing) {
      event.preventDefault();
      state.query += event.key;
      return true;
    }

    return false;
  }

  function wirePointerHandlers(root, lifecycle) {
    const backdrop = root.querySelector(".keydeck-backdrop");
    const closeButton = root.querySelector(".close-button");

    closeButton?.addEventListener("click", () => lifecycle.close?.());
    backdrop?.addEventListener("click", (event) => {
      if (event.target === backdrop) {
        lifecycle.close?.();
      }
    });
  }

  function syncSourceColumnWidth(root) {
    const sourceGrid = root.querySelector(".source-grid");
    if (!sourceGrid) return;

    sourceGrid.style.removeProperty("--source-column-count");
    sourceGrid.removeAttribute("data-column-count");
    const rows = [...sourceGrid.querySelectorAll(".shortcut-row")];
    const widestRow = rows.reduce((widest, row) => Math.max(widest, row.scrollWidth), 0);
    const availableWidth = sourceGrid.clientWidth || sourceGrid.getBoundingClientRect().width || widestRow;
    const minimumColumnWidth = Math.max(widestRow, 430);
    const gap = 22;
    const sourceCount = sourceGrid.querySelectorAll(".source-section").length;
    const columnCount = Math.max(
      1,
      Math.min(sourceCount, Math.floor((availableWidth + gap) / (minimumColumnWidth + gap)))
    );

    sourceGrid.style.setProperty("--source-column-count", String(columnCount));
    sourceGrid.dataset.columnCount = String(columnCount);
    distributeSourceSections(sourceGrid, columnCount);
  }

  function distributeSourceSections(sourceGrid, columnCount) {
    const sections = [...sourceGrid.querySelectorAll(".source-section")];
    if (sections.length === 0) return;

    sourceGrid.replaceChildren();

    for (const column of chooseSourceColumns(sections, columnCount)) {
      const columnElement = sourceGrid.ownerDocument.createElement("div");
      columnElement.className = "source-column";
      columnElement.append(...column);
      sourceGrid.append(columnElement);
    }
  }

  function chooseSourceColumns(sections, columnCount) {
    if (columnCount >= 3) return sections.map((section) => [section]);

    if (columnCount === 2) {
      return balanceSourceSections(sections);
    }

    return [sections];
  }

  function balanceSourceSections(sections) {
    const weights = sections.map(countSectionRows);
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    const targetWeight = totalWeight / 2;
    const largestWeight = Math.max(...weights);
    const largestIndex = weights.indexOf(largestWeight);

    if (largestWeight > totalWeight - largestWeight) {
      const precedingWeight = weights.slice(0, largestIndex).reduce((sum, weight) => sum + weight, 0);
      const [firstChunk, secondChunk] = splitSourceSectionNearWeight(sections[largestIndex], targetWeight - precedingWeight);

      if (secondChunk) {
        return [
          [...sections.slice(0, largestIndex), firstChunk],
          [secondChunk, ...sections.slice(largestIndex + 1)]
        ];
      }
      // Single-group section can't be split; fall back to splitting between whole sections.
    }

    const splitIndex = findBalancedSplitIndex(weights, targetWeight);
    return [sections.slice(0, splitIndex), sections.slice(splitIndex)];
  }

  function splitSourceSectionNearWeight(section, targetWeight) {
    const groups = [...section.querySelectorAll(":scope > .shortcut-group")];
    if (groups.length <= 1) return [section, null];

    const groupWeights = groups.map(countSectionRows);
    const splitIndex = findBalancedSplitIndex(groupWeights, targetWeight);

    return [
      cloneSourceSectionWithGroups(section, groups.slice(0, splitIndex), false),
      cloneSourceSectionWithGroups(section, groups.slice(splitIndex), true)
    ];
  }

  function findBalancedSplitIndex(weights, targetWeight) {
    let splitIndex = 1;
    let leftWeight = weights[0];

    while (
      splitIndex < weights.length - 1 &&
      Math.abs((leftWeight + weights[splitIndex]) - targetWeight) <= Math.abs(leftWeight - targetWeight)
    ) {
      leftWeight += weights[splitIndex];
      splitIndex += 1;
    }

    return splitIndex;
  }

  function cloneSourceSectionWithGroups(section, groups, isContinuation) {
    const fragment = section.ownerDocument.createElement("section");
    const title = section.querySelector(":scope > .source-title");
    fragment.className = "source-section";

    if (title) {
      const clonedTitle = title.cloneNode(true);
      if (isContinuation) clonedTitle.classList.add("source-title-continuation");
      fragment.append(clonedTitle);
    }

    fragment.append(...groups);
    return fragment;
  }

  function countSectionRows(section) {
    return Math.max(1, section.querySelectorAll(".shortcut-row").length);
  }

  function matchesShortcut(tokens, source, group, shortcut) {
    const haystack = normalizeSearchText([
      source,
      group,
      shortcut.label,
      ...shortcut.keys
    ].join(" "));

    return tokens.every((token) => haystack.includes(token));
  }

  function tokenize(query) {
    return normalizeSearchText(query).split(/\s+/).filter(Boolean);
  }

  function normalizeSearchText(value) {
    return String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function countShortcuts(model) {
    return model?.sources?.reduce((sourceTotal, source) =>
      sourceTotal + source.groups.reduce((groupTotal, group) =>
        groupTotal + group.shortcuts.length, 0), 0) ?? 0;
  }

  function firstLine(value) {
    return String(value ?? "").split(/\r?\n/).find((line) => line.trim())?.trim();
  }

  function normalizeShellCommand(command) {
    if (command && typeof command === "object") {
      return {
        program: command.program,
        args: Array.isArray(command.args) ? command.args : []
      };
    }

    const parts = [];
    const pattern = /"([^"]+)"|(\S+)/g;
    let match;

    while ((match = pattern.exec(command)) !== null) {
      parts.push(match[1] ?? match[2]);
    }

    return {
      program: parts[0] ?? command,
      args: parts.slice(1)
    };
  }

  function element(document, tagName, attributes = {}, children = []) {
    const node = document.createElement(tagName);

    for (const [key, value] of Object.entries(attributes)) {
      if (key === "className") {
        node.className = value;
      } else {
        node.setAttribute(key, value);
      }
    }

    for (const child of children) {
      node.append(child?.nodeType ? child : document.createTextNode(String(child)));
    }

    return node;
  }

  window.Keydeck = {
    createZebarLifecycle,
    createZebarShellDataLoader,
    filterShortcutModel,
    initializeKeydeck,
    renderKeydeck
  };
}());
