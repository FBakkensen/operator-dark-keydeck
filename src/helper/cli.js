#!/usr/bin/env node
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { homedir } from "node:os";

import { loadShortcutModel } from "./model.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "../..");

function parseArgs(argv) {
  const options = {
    curatedPath: resolve(repoRoot, "data/curated-shortcuts.yaml"),
    glazewmPath: resolve(homedir(), ".glzr/glazewm/config.yaml")
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = argv[index + 1];

    if (arg === "--curated") {
      options.curatedPath = resolve(process.cwd(), requireValue(arg, next));
      index += 1;
    } else if (arg === "--glazewm") {
      options.glazewmPath = resolve(process.cwd(), requireValue(arg, next));
      index += 1;
    } else if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  return options;
}

function requireValue(option, value) {
  if (!value || value.startsWith("--")) {
    throw new Error(`${option} requires a path value`);
  }

  return value;
}

function printHelp() {
  process.stdout.write(
    [
      "Usage: node src/helper/cli.js [--curated path] [--glazewm path]",
      "",
      "Writes normalized shortcut JSON to stdout. Diagnostics and errors use stderr."
    ].join("\n")
  );
}

try {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    printHelp();
    process.exitCode = 0;
  } else {
    const model = loadShortcutModel(options);
    process.stdout.write(`${JSON.stringify(model, null, 2)}\n`);
  }
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
