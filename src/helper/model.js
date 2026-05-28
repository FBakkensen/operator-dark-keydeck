import { existsSync, readFileSync } from "node:fs";
import { parseDocument } from "yaml";

const SOURCE_ORDER = ["GlazeWM", "Windows", "PowerToys"];

export function loadShortcutModel({ curatedPath, glazewmPath }) {
  const rows = [
    ...loadGlazeWmRows(glazewmPath),
    ...loadCuratedRows(curatedPath)
  ];

  return buildShortcutModel(rows);
}

export function buildShortcutModel(rows) {
  const mergedRows = mergeEquivalentRows(rows);

  return {
    schemaVersion: 1,
    sources: SOURCE_ORDER.map((source) => {
      const sourceRows = mergedRows.filter((row) => row.source === source);
      const groups = [...new Set(sourceRows.map((row) => row.group))]
        .sort((left, right) => left.localeCompare(right))
        .map((group) => ({
          group,
          shortcuts: sourceRows
            .filter((row) => row.group === group)
            .sort(compareShortcuts)
            .map(({ keys, label }) => ({ keys, label }))
        }))
        .filter((group) => group.shortcuts.length > 0);

      return { source, groups };
    }).filter((source) => source.groups.length > 0)
  };
}

export function loadCuratedRows(filePath) {
  const value = readYamlFile(filePath, "curated shortcut YAML");

  if (value == null) {
    return [];
  }

  if (!isPlainObject(value)) {
    throw new Error("Invalid curated shortcut YAML: top-level value must be an object");
  }

  const rows = [];

  for (const [source, groups] of Object.entries(value)) {
    if (!["Windows", "PowerToys"].includes(source)) {
      throw new Error(`Invalid curated shortcut YAML: unsupported source "${source}"`);
    }

    if (!isPlainObject(groups)) {
      throw new Error(`Invalid curated shortcut YAML: source "${source}" must contain groups`);
    }

    for (const [group, shortcuts] of Object.entries(groups)) {
      if (!Array.isArray(shortcuts)) {
        throw new Error(`Invalid curated shortcut YAML: group "${group}" must be a list`);
      }

      for (const shortcut of shortcuts) {
        if (!isPlainObject(shortcut) || typeof shortcut.label !== "string") {
          throw new Error(`Invalid curated shortcut YAML: group "${group}" has an invalid shortcut`);
        }

        const keys = normalizeKeyList(shortcut.keys ?? shortcut.key);
        if (keys.length === 0) {
          throw new Error(`Invalid curated shortcut YAML: "${shortcut.label}" must define keys`);
        }

        rows.push({ source, group, label: shortcut.label, keys });
      }
    }
  }

  return rows;
}

export function loadGlazeWmRows(filePath) {
  const value = readYamlFile(filePath, "GlazeWM config");

  if (value == null) {
    return [];
  }

  if (!isPlainObject(value)) {
    throw new Error("Invalid GlazeWM config: top-level value must be an object");
  }

  const keybindings = value.keybindings;
  if (keybindings == null) {
    return [];
  }

  if (!Array.isArray(keybindings)) {
    throw new Error("Invalid GlazeWM config: keybindings must be a list");
  }

  return keybindings.flatMap((binding, index) => normalizeGlazeWmBinding(binding, index));
}

export function normalizeKeyChord(chord) {
  if (typeof chord !== "string" || chord.trim() === "") {
    throw new Error("Shortcut key chords must be non-empty strings");
  }

  return chord
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => KEY_TOKEN_LABELS.get(part.toLowerCase()) ?? titleCaseToken(part))
    .join("+");
}

function normalizeGlazeWmBinding(binding, index) {
  if (!isPlainObject(binding)) {
    throw new Error(`Invalid GlazeWM config: keybinding ${index + 1} must be an object`);
  }

  const keys = normalizeKeyList(binding.bindings ?? binding.binding ?? binding.keys ?? binding.key);
  const commands = normalizeStringList(binding.commands ?? binding.command);

  if (keys.length === 0 || commands.length === 0) {
    return [];
  }

  const labels = commands.map(labelGlazeWmCommand);
  const groups = commands.map(groupGlazeWmCommand);

  return [{
    source: "GlazeWM",
    group: chooseGlazeWmGroup(groups),
    label: labels.join(" / "),
    keys
  }];
}

function labelGlazeWmCommand(command) {
  const normalized = command.trim().replace(/\s+/g, " ");
  const [name, ...rest] = normalized.split(" ");
  const options = parseCommandOptions(rest);

  if (name === "focus" && options.direction) return `Focus ${titleCaseToken(options.direction)}`;
  if (name === "focus" && options.workspace) return `Focus Workspace ${options.workspace}`;
  if (name === "focus" && rest[0]?.startsWith("--")) return `Focus ${titleCaseSentence(rest.join(" "))}`;
  if (name === "move" && options.direction) return `Move Window ${titleCaseToken(options.direction)}`;
  if (name === "move" && options.workspace) return `Move Window To Workspace ${options.workspace}`;
  if (name === "move" && rest[0]?.startsWith("--")) return `Move Window ${titleCaseSentence(rest.join(" "))}`;
  if (name === "resize") return labelResize(options, rest);
  if (name === "toggle-floating") return "Toggle Floating";
  if (name === "toggle-fullscreen") return "Toggle Fullscreen";
  if (name === "toggle-tiling") return "Toggle Tiling";
  if (name === "toggle-tiling-direction") return "Toggle Tiling Direction";
  if (name === "toggle-minimized") return "Toggle Minimized";
  if (name === "close") return "Close Window";
  if (name === "shell-exec" || name === "exec") return `Run ${rest.join(" ")}`.trim();
  if (name === "focus-workspace" || name === "workspace") return `Focus Workspace ${rest.join(" ")}`.trim();
  if (name === "move-workspace" || name === "move-to-workspace") return `Move Window To Workspace ${rest.join(" ")}`.trim();
  if (name === "wm") return labelWindowManagerCommand(rest);

  return titleCaseSentence(normalized);
}

function groupGlazeWmCommand(command) {
  const name = command.trim().split(/\s+/)[0];

  if (name === "focus" && command.includes("--workspace")) return "Workspaces";
  if (name === "focus") return "Focus";
  if (name === "move" && command.includes("--workspace")) return "Workspaces";
  if (name === "move" || name === "close" || name.startsWith("toggle-")) return "Window Management";
  if (name === "resize") return "Resize";
  if (name.includes("workspace")) return "Workspaces";
  if (name === "shell-exec" || name === "exec") return "System";
  if (name === "wm") return "Window Manager";

  return "Other";
}

function chooseGlazeWmGroup(groups) {
  const uniqueGroups = [...new Set(groups)];
  return uniqueGroups.length === 1 ? uniqueGroups[0] : "Composed Actions";
}

function labelResize(options, rest) {
  if (options.width) return `Resize Width ${options.width}`;
  if (options.height) return `Resize Height ${options.height}`;
  return `Resize ${rest.join(" ")}`.trim();
}

function labelWindowManagerCommand(parts) {
  const subcommand = parts[0] ?? "";
  const options = parseCommandOptions(parts.slice(1));

  if (subcommand === "cycle-focus") return "Cycle Focus";
  if (subcommand === "enable-binding-mode" && options.name) return `Enable ${options.name} Mode`;
  if (subcommand === "exit") return "Exit GlazeWM";
  if (subcommand === "redraw") return "Redraw GlazeWM";
  if (subcommand === "reload-config") return "Reload GlazeWM Config";
  if (subcommand === "toggle-pause") return "Toggle GlazeWM Pause";

  return `GlazeWM ${titleCaseSentence(parts.join(" "))}`.trim();
}

function parseCommandOptions(parts) {
  const options = {};

  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index];
    if (part.startsWith("--")) {
      options[part.slice(2)] = parts[index + 1] ?? "";
      index += 1;
    }
  }

  return options;
}

function mergeEquivalentRows(rows) {
  const merged = new Map();

  for (const row of rows) {
    const key = `${row.source}\u0000${row.group}\u0000${row.label}`;
    const existing = merged.get(key);

    if (existing) {
      existing.keys = [...new Set([...existing.keys, ...row.keys])];
    } else {
      merged.set(key, { ...row, keys: [...new Set(row.keys)] });
    }
  }

  return [...merged.values()];
}

function compareShortcuts(left, right) {
  const labelCompare = left.label.localeCompare(right.label);
  if (labelCompare !== 0) return labelCompare;
  return left.keys.join(" / ").localeCompare(right.keys.join(" / "));
}

function normalizeKeyList(value) {
  return normalizeStringList(value).map(normalizeKeyChord);
}

function normalizeStringList(value) {
  if (typeof value === "string") {
    return [value];
  }

  if (Array.isArray(value)) {
    return value.filter((item) => typeof item === "string");
  }

  return [];
}

function readYamlFile(filePath, label) {
  if (!filePath || !existsSync(filePath)) {
    return null;
  }

  const raw = readFileSync(filePath, "utf8");
  if (raw.trim() === "") {
    return null;
  }

  const document = parseDocument(raw, { prettyErrors: false });

  if (document.errors.length > 0) {
    throw new Error(`Invalid ${label}: ${document.errors[0].message}`);
  }

  return document.toJSON();
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function titleCaseToken(value) {
  if (/^\d+$/.test(value)) return value;

  return value
    .split("-")
    .map((part) => {
      if (part.length === 0) return part;
      return part[0].toUpperCase() + part.slice(1).toLowerCase();
    })
    .join(" ");
}

function titleCaseSentence(value) {
  return value
    .split(/\s+/)
    .map((part) => part.startsWith("--") ? part : titleCaseToken(part))
    .join(" ");
}

const KEY_TOKEN_LABELS = new Map([
  ["alt", "Alt"],
  ["ctrl", "Ctrl"],
  ["control", "Ctrl"],
  ["shift", "Shift"],
  ["win", "Win"],
  ["super", "Win"],
  ["cmd", "Win"],
  ["enter", "Enter"],
  ["return", "Enter"],
  ["esc", "Esc"],
  ["escape", "Esc"],
  ["space", "Space"],
  ["tab", "Tab"],
  ["backspace", "Backspace"],
  ["left", "Left"],
  ["right", "Right"],
  ["up", "Up"],
  ["down", "Down"],
  ["/", "/"],
  ["?", "?"]
]);
