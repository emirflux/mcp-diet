export function estimateTokens(text) {
  const s = typeof text === "string" ? text : JSON.stringify(text ?? "");
  return Math.max(1, Math.ceil(s.length / 4));
}

function extractToolsArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.tools)) return payload.tools;
  if (payload?.result && Array.isArray(payload.result.tools)) return payload.result.tools;
  return null;
}

function shortenProse(text, maxLen) {
  if (typeof text !== "string") return text;
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLen) return normalized;
  const firstSentence = normalized.match(/^[^.!?]+[.!?]/);
  if (firstSentence && firstSentence[0].length <= maxLen && firstSentence[0].length >= 16) {
    return firstSentence[0].trim();
  }
  return `${normalized.slice(0, Math.max(8, maxLen - 1)).trimEnd()}…`;
}

function slimSchemaNode(node) {
  if (!node || typeof node !== "object") return node;
  if (Array.isArray(node)) return node.map((item) => slimSchemaNode(item));

  const out = {};
  for (const [k, v] of Object.entries(node)) {
    if (k === "examples" || k === "$comment" || k === "title") continue;
    if (k === "description" && typeof v === "string") {
      out[k] = shortenProse(v, 80);
    } else if (k === "properties" && v && typeof v === "object") {
      const props = {};
      for (const [pk, pv] of Object.entries(v)) {
        props[pk] = slimSchemaNode(pv);
      }
      out[k] = props;
    } else {
      out[k] = slimSchemaNode(v);
    }
  }
  return out;
}

export function analyzeToolsPayload(payload, contextWindow = 200_000) {
  const tools = extractToolsArray(payload);
  if (!tools) {
    throw new Error('Expected an MCP tools/list JSON object ({ "tools": [...] }) or an array of tool definitions.');
  }

  const rows = tools
    .map((tool) => {
      const raw = JSON.stringify(tool);
      const tokens = estimateTokens(raw);
      const descLen = typeof tool?.description === "string" ? tool.description.length : 0;
      const schemaProps =
        tool?.inputSchema?.properties && typeof tool.inputSchema.properties === "object"
          ? Object.keys(tool.inputSchema.properties).length
          : 0;
      const bloated = tokens > 250 || descLen > 280;
      return {
        name: String(tool?.name || "unnamed_tool"),
        tokens,
        descLen,
        params: schemaProps,
        bloated,
      };
    })
    .sort((a, b) => b.tokens - a.tokens);

  const totalTokens = rows.reduce((sum, r) => sum + r.tokens, 0);
  const bloatedCount = rows.filter((r) => r.bloated).length;
  const contextPct = Number(((totalTokens / contextWindow) * 100).toFixed(2));

  return {
    toolCount: rows.length,
    totalTokens,
    contextWindow,
    contextPct,
    bloatedCount,
    tools: rows,
  };
}

export function slimToolsPayload(payload) {
  const tools = extractToolsArray(payload);
  if (!tools) {
    throw new Error('Expected an MCP tools/list JSON object ({ "tools": [...] }) or an array of tool definitions.');
  }

  const beforeTokens = estimateTokens(JSON.stringify({ tools }));
  const slimmedTools = tools.map((tool) => {
    const next = {
      name: tool.name,
      description: shortenProse(tool.description || "", 120),
    };
    if (tool.inputSchema) {
      next.inputSchema = slimSchemaNode(tool.inputSchema);
    }
    return next;
  });

  const slimmed = { tools: slimmedTools };
  const afterTokens = estimateTokens(JSON.stringify(slimmed));
  const savedTokens = Math.max(0, beforeTokens - afterTokens);
  const savedPct = beforeTokens > 0 ? Number(((savedTokens / beforeTokens) * 100).toFixed(1)) : 0;

  return {
    slimmed,
    beforeTokens,
    afterTokens,
    savedTokens,
    savedPct,
  };
}

export function formatBarChart(analysis, maxBarWidth = 24) {
  const maxTok = Math.max(...analysis.tools.map((t) => t.tokens), 1);
  const lines = [
    `mcp-diet — ${analysis.toolCount} tools · ~${analysis.totalTokens.toLocaleString()} tokens (${analysis.contextPct}% of ${Math.round(analysis.contextWindow / 1000)}K window)`,
    `Heuristic estimate: ~4 chars/token · ${analysis.bloatedCount} bloated tool(s) (>250 tok or >280 char desc)\n`,
  ];
  for (const t of analysis.tools) {
    const len = Math.max(1, Math.round((t.tokens / maxTok) * maxBarWidth));
    const bar = "#".repeat(len).padEnd(maxBarWidth, " ");
    const flag = t.bloated ? " [BLOAT]" : "";
    lines.push(`${t.name.padEnd(28).slice(0, 28)} |${bar}| ${String(t.tokens).padStart(5)} tok${flag}`);
  }
  return lines.join("\n");
}
