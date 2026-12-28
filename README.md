<div align="center">

<p><strong>English</strong> · <a href="README.zh-CN.md">简体中文</a> · <a href="https://ornitorank.me/mcp-diet">Live Web Profiler</a></p>

# mcp-diet

**See how many tokens your MCP servers burn before you type a single prompt — and deterministically shrink bloated tool schemas.**

Zero dependencies · Node 18+ CLI + [Live Web Profiler](https://ornitorank.me/mcp-diet) · Works with Claude Code, Cursor & Codex MCP configs.

[![License: MIT](https://img.shields.io/badge/License-MIT-6d38f5.svg)](LICENSE)
[![CI](https://github.com/emirflux/mcp-diet/actions/workflows/ci.yml/badge.svg)](https://github.com/emirflux/mcp-diet/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/Node-18%2B%20zero%20deps-10B981.svg)](package.json)

</div>

---

## Why `mcp-diet`?

Attach 5–10 MCP servers to Claude Code or Cursor and verbose tool descriptions + JSON Schema examples quietly eat thousands of tokens on **every single prompt**.

`mcp-diet` profiles any MCP `tools/list` JSON (or client config), flags bloated tools, and deterministically strips redundant prose & examples while preserving every `name`, `type`, `enum`, `required`, and `properties` key.

> **Honesty note:** Token counts use a transparent `~4 chars/token` heuristic so it runs offline with zero API calls or external tokenizers.

## Quick Start

```bash
# Run directly via npx (zero install)
npx mcp-token-diet scan --demo

# Profile your own MCP tools/list JSON (or claude_desktop_config.json)
npx mcp-token-diet scan ./my-mcp-tools.json

# Deterministically compress verbose tool schemas
npx mcp-token-diet diet ./my-mcp-tools.json --out ./slim-tools.json
```

Or run locally from source:

```bash
git clone https://github.com/emirflux/mcp-diet.git
cd mcp-diet
node bin/mcp-diet.mjs scan --demo
```

## Live Web Profiler (No Install)

Paste any `tools/list` JSON directly in your browser (100% client-side, nothing uploaded):
**https://ornitorank.me/mcp-diet**

## Companion Open-Source Tools

- **[`slimdom`](https://github.com/emirflux/slimdom)** — 3.20 MB Rust HTML-to-Agent reader & MCP server (`90%–97%` fewer tokens in `~1 ms`).
- **[`open-profound`](https://github.com/emirflux/open-profound)** — Self-hosted AI citation & readiness tracker (MIT).
- **[`agent-ready-templates`](https://github.com/emirflux/agent-ready-templates)** — 14 copy-paste templates for Next.js, Cloudflare, Shopify, Express & FastAPI.
- **Live AI Bot Matrix:** [ornitorank.me/bot-matrix](https://ornitorank.me/bot-matrix)

## License

[MIT License](LICENSE)
