#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeToolsPayload, formatBarChart, slimToolsPayload } from "../src/analyzer.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_PATH = path.resolve(__dirname, "../examples/sample-mcp-tools.json");

function printHelp() {
  console.log(`mcp-diet — MCP Context Bloat Profiler & Schema Slimmer (MIT)

Usage:
  mcp-diet scan <tools.json>      Profile an MCP tools/list JSON or Claude/Cursor mcp.json config
  mcp-diet scan --demo            Run on the bundled 12-tool bloated sample stack
  mcp-diet diet <tools.json> [--out slim-tools.json]
                                  Deterministically compress verbose tool descriptions
`);
}

function summarizeMcpConfig(parsed) {
  const servers = parsed.mcpServers && typeof parsed.mcpServers === "object" ? parsed.mcpServers : {};
  const names = Object.keys(servers);
  console.log(`mcp-diet — MCP client config detected (${names.length} server(s)):`);
  for (const name of names) {
    const cfg = servers[name] || {};
    const cmd = [cfg.command, ...(Array.isArray(cfg.args) ? cfg.args : [])].filter(Boolean).join(" ") || cfg.url || "(remote)";
    console.log(`  - ${name}: ${cmd}`);
  }
  console.log("\nTip: Export each server's tools/list response to JSON and run `mcp-diet scan <file.json>` to measure exact token bloat.");
}

function main() {
  const argv = process.argv.slice(2);
  const cmd = argv[0];

  if (!cmd || cmd === "--help" || cmd === "-h" || cmd === "help") {
    printHelp();
    return;
  }

  if (cmd === "scan") {
    const isDemo = argv.includes("--demo");
    const target = isDemo ? SAMPLE_PATH : argv[1];
    if (!target) {
      printHelp();
      process.exit(1);
    }
    const raw = fs.readFileSync(path.resolve(target), "utf8");
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && parsed.mcpServers && !parsed.tools && !Array.isArray(parsed)) {
      summarizeMcpConfig(parsed);
      return;
    }
    const analysis = analyzeToolsPayload(parsed);
    console.log(formatBarChart(analysis));
    return;
  }

  if (cmd === "diet") {
    const target = argv[1];
    if (!target) {
      console.error("Usage: mcp-diet diet <tools.json> [--out slim-tools.json]");
      process.exit(1);
    }
    const outIdx = argv.indexOf("--out");
    const outPath = outIdx !== -1 ? argv[outIdx + 1] : null;
    const raw = fs.readFileSync(path.resolve(target), "utf8");
    const parsed = JSON.parse(raw);
    const res = slimToolsPayload(parsed);
    console.log(
      `Compressed MCP schema: ${res.beforeTokens} -> ${res.afterTokens} tokens (saved ${res.savedTokens} tokens, -${res.savedPct}%)`
    );
    if (outPath) {
      fs.writeFileSync(path.resolve(outPath), JSON.stringify(res.slimmed, null, 2) + "\n", "utf8");
      console.log(`Wrote slimmed schema to ${outPath}`);
    } else {
      console.log(JSON.stringify(res.slimmed, null, 2));
    }
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}

main();
