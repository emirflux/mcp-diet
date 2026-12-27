import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { analyzeToolsPayload, slimToolsPayload } from "../src/analyzer.mjs";

const sample = JSON.parse(
  fs.readFileSync(path.resolve("examples/sample-mcp-tools.json"), "utf8")
);

test("analyzes bloated MCP tools and flags >250 tok or >280 char descriptions", () => {
  const res = analyzeToolsPayload(sample);
  assert.equal(res.toolCount, 12);
  assert.ok(res.totalTokens > 1500);
  assert.ok(res.bloatedCount >= 4);
  assert.equal(res.tools[0].name, "github_create_pull_request");
});

test("slims verbose descriptions while keeping required and property keys intact", () => {
  const res = slimToolsPayload(sample);
  assert.ok(res.afterTokens < res.beforeTokens);
  assert.ok(res.savedPct > 20);
  const prTool = res.slimmed.tools.find((t) => t.name === "github_create_pull_request");
  assert.deepEqual(prTool.inputSchema.required, ["owner", "repo", "title", "head", "base"]);
  assert.ok(prTool.inputSchema.properties.owner);
  assert.equal(prTool.inputSchema.examples, undefined);
});
